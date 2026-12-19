"""Safely merge newly authored overlay slides into a base PPTX deck.

Preserves untouched slides, user screenshots, and existing embedded videos while:
- Prefixing overlaid media filenames to prevent collisions
- Preserving or replacing notesSlides cleanly
- Trimming trailing slides cleanly from presentation.xml, .rels, and [Content_Types].xml
- Uniformly renumbering all 'NN / TOTAL' footers and optional 'SECTION / NN' headers
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import tempfile
import xml.etree.ElementTree as ET
import zipfile

NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main"
NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
NS_CT = "http://schemas.openxmlformats.org/package/2006/content-types"

for prefix, uri in [
    ("p", NS_P),
    ("a", NS_A),
    ("r", NS_R),
    ("p14", "http://schemas.microsoft.com/office/powerpoint/2010/main"),
    ("a16", "http://schemas.microsoft.com/office/drawing/2014/main"),
    ("mc", "http://schemas.openxmlformats.org/markup-compatibility/2006"),
    ("p15", "http://schemas.microsoft.com/office/powerpoint/2012/main"),
    ("a14", "http://schemas.microsoft.com/office/drawing/2010/main"),
    ("c", "http://schemas.openxmlformats.org/drawingml/2006/chart"),
    ("dgm", "http://schemas.openxmlformats.org/drawingml/2006/diagram"),
]:
    ET.register_namespace(prefix, uri)

FOOTER_RE = re.compile(r"^\d{1,2}\s*/\s*\d{1,2}$")
HEADER_RE = re.compile(r"^([A-Z][A-Z\s]+?)\s*/\s*(\d{1,2})$")


def to_xml(root: ET.Element, default_ns: str | None = None) -> bytes:
    if default_ns:
        ET.register_namespace("", default_ns)
    out = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    if default_ns:
        ET.register_namespace("", "")
    return out


def get_ordered_slides(zf: zipfile.ZipFile) -> list[tuple[str, str, str]]:
    pres = ET.fromstring(zf.read("ppt/presentation.xml"))
    rels = {el.attrib["Id"]: el.attrib["Target"] for el in ET.fromstring(zf.read("ppt/_rels/presentation.xml.rels"))}
    ordered = []
    for sld in pres.findall(f".//{{{NS_P}}}sldIdLst/{{{NS_P}}}sldId"):
        sid = sld.attrib["id"]
        rid = sld.attrib[f"{{{NS_R}}}id"]
        target = rels[rid].lstrip("/")
        if not target.startswith("ppt/"):
            target = "ppt/" + target
        ordered.append((sid, rid, target))
    return ordered


def set_para_text_preserve_style(p_el: ET.Element, new_text: str) -> None:
    runs = p_el.findall(f"{{{NS_A}}}r")
    if not runs:
        return
    first_t = runs[0].find(f"{{{NS_A}}}t")
    if first_t is None:
        first_t = ET.SubElement(runs[0], f"{{{NS_A}}}t")
    first_t.text = new_text
    for r in runs[1:]:
        p_el.remove(r)


def normalize_slide_stamps(xml_bytes: bytes, slide_num: int, total: int, section: str | None) -> bytes:
    root = ET.fromstring(xml_bytes)
    nn = f"{slide_num:02d}"
    for p_el in root.findall(f".//{{{NS_A}}}p"):
        raw = "".join(t.text or "" for t in p_el.findall(f".//{{{NS_A}}}t")).strip()
        if not raw:
            continue
        if FOOTER_RE.match(raw):
            set_para_text_preserve_style(p_el, f"{nn} / {total}")
        elif section and HEADER_RE.match(raw):
            set_para_text_preserve_style(p_el, f"{section}  /  {nn}")
    return to_xml(root)


def parse_map(spec: str) -> dict[int, int]:
    mapping: dict[int, int] = {}
    if not spec.strip():
        return mapping
    for pair in spec.split(","):
        pair = pair.strip()
        if not pair:
            continue
        tgt_s, ov_s = pair.split(":")
        mapping[int(tgt_s.strip())] = int(ov_s.strip())
    return mapping


def merge_decks(
    base_pptx: str,
    overlay_pptx: str | None,
    replace_map: dict[int, int],
    total: int | None,
    section_tags: dict[int, str],
    out_pptx: str,
    layout_target: str = "../slideLayouts/slideLayout6.xml",
) -> None:
    out_dir = os.path.dirname(os.path.abspath(out_pptx))
    os.makedirs(out_dir, exist_ok=True)
    fd, tmp_out = tempfile.mkstemp(suffix=".pptx", dir=out_dir)
    os.close(fd)

    try:
        with zipfile.ZipFile(base_pptx, "r") as zsrc:
            src_ordered = get_ordered_slides(zsrc)
            final_total = total or len(src_ordered)
            if final_total > len(src_ordered):
                raise ValueError(f"Target total ({final_total}) exceeds base slide count ({len(src_ordered)})")

            kept_entries = src_ordered[:final_total]
            dropped_entries = src_ordered[final_total:]
            dropped_slide_paths = {t for _, _, t in dropped_entries}
            dropped_rids = {rid for _, rid, _ in dropped_entries}
            dropped_rel_paths = {t.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels" for t in dropped_slide_paths}

            dropped_notes: set[str] = set()
            for rp in dropped_rel_paths:
                if rp in zsrc.namelist():
                    for rel in ET.fromstring(zsrc.read(rp)):
                        if rel.attrib.get("Type", "").endswith("/notesSlide"):
                            nt = rel.attrib["Target"].lstrip("/")
                            nt = "ppt/" + nt[3:] if nt.startswith("../") else (nt if nt.startswith("ppt/") else "ppt/slides/" + nt)
                            dropped_notes.add(nt)
                            dropped_notes.add(nt.replace("ppt/notesSlides/", "ppt/notesSlides/_rels/") + ".rels")

            override_files: dict[str, bytes] = {}
            extra_files: dict[str, tuple[bytes, int]] = {}
            needed_exts: set[str] = set()

            if overlay_pptx and replace_map:
                with zipfile.ZipFile(overlay_pptx, "r") as zhlp:
                    hlp_ordered = get_ordered_slides(zhlp)
                    for target_idx, hlp_idx in replace_map.items():
                        _, _, target_slide_path = kept_entries[target_idx - 1]
                        _, _, hlp_slide_path = hlp_ordered[hlp_idx - 1]
                        target_rel_path = target_slide_path.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels"
                        hlp_rel_path = hlp_slide_path.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels"

                        existing_notes_path = None
                        if target_rel_path in zsrc.namelist():
                            for rel in ET.fromstring(zsrc.read(target_rel_path)):
                                if rel.attrib.get("Type", "").endswith("/notesSlide"):
                                    nt = rel.attrib["Target"].lstrip("/")
                                    existing_notes_path = "ppt/" + nt[3:] if nt.startswith("../") else (nt if nt.startswith("ppt/") else "ppt/" + nt)
                                    break

                        slide_bytes = zhlp.read(hlp_slide_path)
                        hr_root = ET.fromstring(zhlp.read(hlp_rel_path))
                        for rel in list(hr_root):
                            rtype = rel.attrib.get("Type", "")
                            tgt = rel.attrib.get("Target", "")
                            if rtype.endswith("/slideLayout"):
                                rel.attrib["Target"] = layout_target
                            elif rtype.endswith("/notesSlide"):
                                hlp_nt = tgt.lstrip("/")
                                hlp_nt = "ppt/" + hlp_nt[3:] if hlp_nt.startswith("../") else (hlp_nt if hlp_nt.startswith("ppt/") else "ppt/" + hlp_nt)
                                if existing_notes_path and hlp_nt in zhlp.namelist():
                                    override_files[existing_notes_path] = zhlp.read(hlp_nt)
                                    rel.attrib["Target"] = "../notesSlides/" + os.path.basename(existing_notes_path)
                                else:
                                    hr_root.remove(rel)
                            elif "/media/" in tgt:
                                hlp_media = tgt.lstrip("/")
                                hlp_media = "ppt/" + hlp_media[3:] if hlp_media.startswith("../") else (hlp_media if hlp_media.startswith("ppt/") else "ppt/" + hlp_media)
                                base = os.path.basename(hlp_media)
                                ext = os.path.splitext(base)[1].lstrip(".").lower()
                                if ext:
                                    needed_exts.add(ext)
                                new_name = f"ov_p{target_idx:02d}_{base}"
                                if hlp_media in zhlp.namelist():
                                    ctype = zipfile.ZIP_STORED if ext == "mp4" else zipfile.ZIP_DEFLATED
                                    extra_files[f"ppt/media/{new_name}"] = (zhlp.read(hlp_media), ctype)
                                rel.attrib["Target"] = f"../media/{new_name}"

                        override_files[target_slide_path] = slide_bytes
                        override_files[target_rel_path] = to_xml(hr_root, NS_REL)

            for slide_num, (_, _, sp) in enumerate(kept_entries, 1):
                raw_xml = override_files.get(sp, zsrc.read(sp))
                override_files[sp] = normalize_slide_stamps(raw_xml, slide_num, final_total, section_tags.get(slide_num))

            pres_root = ET.fromstring(zsrc.read("ppt/presentation.xml"))
            sld_id_lst = pres_root.find(f"{{{NS_P}}}sldIdLst")
            for sld in list(sld_id_lst):
                if sld.attrib.get(f"{{{NS_R}}}id") in dropped_rids:
                    sld_id_lst.remove(sld)
            override_files["ppt/presentation.xml"] = to_xml(pres_root)

            prels_root = ET.fromstring(zsrc.read("ppt/_rels/presentation.xml.rels"))
            for rel in list(prels_root):
                if rel.attrib.get("Id") in dropped_rids:
                    prels_root.remove(rel)
            override_files["ppt/_rels/presentation.xml.rels"] = to_xml(prels_root, NS_REL)

            ct_root = ET.fromstring(zsrc.read("[Content_Types].xml"))
            dropped_part_names = {"/" + p for p in (dropped_slide_paths | dropped_notes)}
            existing_exts = set()
            for el in list(ct_root):
                tag = el.tag.split("}")[-1]
                if tag == "Override" and el.attrib.get("PartName") in dropped_part_names:
                    ct_root.remove(el)
                elif tag == "Default":
                    existing_exts.add(el.attrib.get("Extension", "").lower())
            ext_mime = {"svg": "image/svg+xml", "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "mp4": "video/mp4"}
            for ext in needed_exts:
                if ext not in existing_exts and ext in ext_mime:
                    ET.SubElement(ct_root, f"{{{NS_CT}}}Default", {"Extension": ext, "ContentType": ext_mime[ext]})
            override_files["[Content_Types].xml"] = to_xml(ct_root, NS_CT)

            skip_paths = dropped_slide_paths | dropped_rel_paths | dropped_notes
            with zipfile.ZipFile(tmp_out, "w") as zout:
                written = set()
                for item in zsrc.infolist():
                    if item.filename in skip_paths:
                        continue
                    data = override_files.get(item.filename, zsrc.read(item.filename))
                    zout.writestr(item, data, compress_type=item.compress_type)
                    written.add(item.filename)
                for fname, (data, ctype) in extra_files.items():
                    if fname not in written:
                        zout.writestr(fname, data, compress_type=ctype)
                        written.add(fname)

        shutil.copy2(tmp_out, out_pptx)
        print(f"Merged {len(replace_map)} overlay slides -> {out_pptx} (total={final_total} slides)")
    finally:
        if os.path.exists(tmp_out):
            os.remove(tmp_out)


def main() -> None:
    parser = argparse.ArgumentParser(description="Merge overlay slides into a base PPTX deck safely.")
    parser.add_argument("--base", required=True, help="Base backup PPTX")
    parser.add_argument("--overlay", default=None, help="Overlay PPTX containing newly authored slides")
    parser.add_argument("--map", default="", help="Comma-separated 'targetSlide:overlaySlide' pairs (1-based), e.g. '5:1,39:2'")
    parser.add_argument("--total", type=int, default=None, help="Final slide count (drops trailing slides beyond --total)")
    parser.add_argument("--tags-json", default=None, help="Optional JSON file mapping slide number string -> SECTION tag")
    parser.add_argument("--out", required=True, help="Output PPTX path")
    args = parser.parse_args()

    section_tags: dict[int, str] = {}
    if args.tags_json:
        with open(args.tags_json, "r", encoding="utf-8") as f:
            section_tags = {int(k): v for k, v in json.load(f).items()}

    merge_decks(
        base_pptx=args.base,
        overlay_pptx=args.overlay,
        replace_map=parse_map(args.map),
        total=args.total,
        section_tags=section_tags,
        out_pptx=args.out,
    )


if __name__ == "__main__":
    main()
