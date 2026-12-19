"""Embed a playable MP4 video natively onto the target poster image of a PPTX slide.

Enforces all PowerPoint OOXML invariants:
- <a:hlinkClick r:id="" action="ppaction://media"/> placed strictly BEFORE <a:extLst>
- <a:videoFile> + <p14:media> + <p:timing> wired to the poster shape's spid
- MP4 stored as ZIP_STORED (uncompressed) + video/mp4 Default in [Content_Types].xml
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import tempfile
import xml.etree.ElementTree as ET
import zipfile

NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_CT = "http://schemas.openxmlformats.org/package/2006/content-types"


def to_xml(root: ET.Element, default_ns: str | None = None) -> bytes:
    if default_ns:
        ET.register_namespace("", default_ns)
    out = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    if default_ns:
        ET.register_namespace("", "")
    return out


def get_ordered_slides(zf: zipfile.ZipFile) -> list[str]:
    pres = ET.fromstring(zf.read("ppt/presentation.xml"))
    rels = {el.attrib["Id"]: el.attrib["Target"] for el in ET.fromstring(zf.read("ppt/_rels/presentation.xml.rels"))}
    ordered: list[str] = []
    for sld in pres.findall(f".//{{{NS_P}}}sldIdLst/{{{NS_P}}}sldId"):
        rid = sld.attrib[f"{{{NS_R}}}id"]
        target = rels[rid].lstrip("/")
        if not target.startswith("ppt/"):
            target = "ppt/" + target
        ordered.append(target)
    return ordered


def attach_video_to_largest_pic(
    slide_xml: bytes,
    rels_xml: bytes,
    target_media_name: str,
    min_width_emu: int = 4500000,
) -> tuple[bytes, bytes, bool]:
    """Attach click-to-play MP4 video onto the first poster <p:pic> wider than min_width_emu."""
    xml_text = slide_xml.decode("utf-8")
    rels_text = rels_xml.decode("utf-8")

    pic_pattern = re.compile(r"<p:pic\b[^>]*>.*?</p:pic>", re.DOTALL)
    existing_ids = set(re.findall(r'Id="([^"]+)"', rels_text))
    rid_video = "rIdVidEmbed1"
    rid_media = "rIdMedEmbed1"
    while rid_video in existing_ids:
        rid_video += "x"
    while rid_media in existing_ids:
        rid_media += "x"

    found_pic_id: str | None = None

    def patch_pic(m: re.Match) -> str:
        nonlocal found_pic_id
        pic = m.group(0)
        if found_pic_id is not None:
            return pic
        ext_m = re.search(r'<a:ext\b[^>]*\bcx="(\d+)"', pic)
        if not ext_m or int(ext_m.group(1)) < min_width_emu:
            return pic
        id_m = re.search(r'<p:cNvPr\b[^>]*\bid="(\d+)"', pic)
        if not id_m:
            return pic
        found_pic_id = id_m.group(1)

        hlink_el = (
            '<a:hlinkClick xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'r:id="" action="ppaction://media"/>'
        )

        def add_hlink(cm: re.Match) -> str:
            tag = cm.group(0)
            if "ppaction://media" in tag:
                return tag
            if "<a:extLst" in tag:
                return tag.replace("<a:extLst", f"{hlink_el}<a:extLst", 1)
            if tag.endswith("/>"):
                return tag[:-2] + f">{hlink_el}</p:cNvPr>"
            return tag.replace("</p:cNvPr>", f"{hlink_el}</p:cNvPr>", 1)

        pic = re.sub(r"<p:cNvPr\b[^>]*?(?:/>|>.*?</p:cNvPr>)", add_hlink, pic, count=1, flags=re.DOTALL)

        media_ext = (
            f'<a:videoFile xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            f'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:link="{rid_video}"/>'
            f'<p:extLst><p:ext uri="{{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}}">'
            f'<p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" '
            f'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="{rid_media}"/>'
            f"</p:ext></p:extLst>"
        )
        if "<p:nvPr/>" in pic:
            pic = pic.replace("<p:nvPr/>", f"<p:nvPr>{media_ext}</p:nvPr>", 1)
        elif "<p:nvPr />" in pic:
            pic = pic.replace("<p:nvPr />", f"<p:nvPr>{media_ext}</p:nvPr>", 1)
        elif "</p:nvPr>" in pic:
            pic = pic.replace("</p:nvPr>", f"{media_ext}</p:nvPr>", 1)
        return pic

    new_xml = pic_pattern.sub(patch_pic, xml_text)
    if found_pic_id is None:
        return slide_xml, rels_xml, False

    rel_entries = (
        f'<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/video" '
        f'Target="../media/{target_media_name}" Id="{rid_video}"/>'
        f'<Relationship Type="http://schemas.openxmlformats.org/office/2007/relationships/media" '
        f'Target="../media/{target_media_name}" Id="{rid_media}"/>'
    )
    new_rels = rels_text.replace("</Relationships>", f"{rel_entries}</Relationships>", 1)

    timing_xml = (
        f'<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">'
        f'<p:childTnLst><p:video><p:cMediaNode vol="80000">'
        f'<p:cTn id="2" fill="remove" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn>'
        f'<p:tgtEl><p:spTgt spid="{found_pic_id}"/></p:tgtEl>'
        f"</p:cMediaNode></p:video></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>"
    )
    if "<p:timing" not in new_xml:
        new_xml = new_xml.replace("</p:sld>", f"{timing_xml}</p:sld>", 1)

    return new_xml.encode("utf-8"), new_rels.encode("utf-8"), True


def embed_video_in_pptx(
    pptx_path: str,
    slide_num: int,
    video_path: str,
    out_path: str | None = None,
    media_name: str | None = None,
    min_width_emu: int = 4500000,
) -> str:
    target_out = out_path or pptx_path
    target_media = media_name or f"embedded_p{slide_num:02d}_{os.path.basename(video_path)}"

    out_dir = os.path.dirname(os.path.abspath(target_out))
    os.makedirs(out_dir, exist_ok=True)
    fd, tmp_out = tempfile.mkstemp(suffix=".pptx", dir=out_dir)
    os.close(fd)

    try:
        with zipfile.ZipFile(pptx_path, "r") as zin:
            slides = get_ordered_slides(zin)
            if slide_num < 1 or slide_num > len(slides):
                raise ValueError(f"Slide {slide_num} out of range (deck has {len(slides)} slides)")
            slide_path = slides[slide_num - 1]
            rels_path = slide_path.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels"

            s_xml = zin.read(slide_path)
            r_xml = zin.read(rels_path)
            new_s_xml, new_r_xml, ok = attach_video_to_largest_pic(s_xml, r_xml, target_media, min_width_emu)
            if not ok:
                raise RuntimeError(
                    f"No poster <p:pic> wider than {min_width_emu} EMU found on P{slide_num:02d} ({slide_path})"
                )

            ct_root = ET.fromstring(zin.read("[Content_Types].xml"))
            has_mp4 = any(
                el.tag.endswith("}Default") and el.attrib.get("Extension", "").lower() == "mp4"
                for el in ct_root
            )
            if not has_mp4:
                ET.SubElement(ct_root, f"{{{NS_CT}}}Default", {"Extension": "mp4", "ContentType": "video/mp4"})
            new_ct = to_xml(ct_root, NS_CT)

            overrides = {
                slide_path: new_s_xml,
                rels_path: new_r_xml,
                "[Content_Types].xml": new_ct,
            }
            media_zip_path = f"ppt/media/{target_media}"
            with open(video_path, "rb") as vf:
                mp4_bytes = vf.read()

            with zipfile.ZipFile(tmp_out, "w") as zout:
                written = set()
                for item in zin.infolist():
                    if item.filename == media_zip_path:
                        continue
                    data = overrides.get(item.filename, zin.read(item.filename))
                    zout.writestr(item, data, compress_type=item.compress_type)
                    written.add(item.filename)
                zout.writestr(media_zip_path, mp4_bytes, compress_type=zipfile.ZIP_STORED)

        shutil.copy2(tmp_out, target_out)
        print(f"Embedded {target_media} ({len(mp4_bytes):,} B, ZIP_STORED) on P{slide_num:02d} -> {target_out}")
        return target_out
    finally:
        if os.path.exists(tmp_out):
            os.remove(tmp_out)


def main() -> None:
    parser = argparse.ArgumentParser(description="Embed a playable MP4 video into a PPTX slide poster image.")
    parser.add_argument("pptx", help="Source PPTX path")
    parser.add_argument("--slide", required=True, type=int, help="1-based slide number")
    parser.add_argument("--video", required=True, help="Path to local .mp4 file")
    parser.add_argument("--out", default=None, help="Output PPTX path (defaults to in-place update)")
    parser.add_argument("--media-name", default=None, help="Filename inside ppt/media/ (e.g. demo_p36.mp4)")
    parser.add_argument("--min-width-emu", type=int, default=4500000, help="Minimum poster width in EMU (1 px = 9525 EMU)")
    args = parser.parse_args()

    embed_video_in_pptx(
        pptx_path=args.pptx,
        slide_num=args.slide,
        video_path=args.video,
        out_path=args.out,
        media_name=args.media_name,
        min_width_emu=args.min_width_emu,
    )


if __name__ == "__main__":
    main()
