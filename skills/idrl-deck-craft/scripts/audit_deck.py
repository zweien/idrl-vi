"""Zero-dependency OOXML, media, typography, placeholder, and consistency auditor for IDRL PPTX decks.

Checks performed:
- XML well-formedness across every .xml and .rels entry in the archive
- Broken relationship targets (verifies every internal slide rel target exists in the ZIP)
- Slide count, 'NN / TOTAL' page stamps, and zero raw repository URLs on visible slides
- Embedded MP4 invariants: hlinkClick BEFORE extLst, videoFile, p14:media, timing, ZIP_STORED, mp4 MIME
- Single-line <a:lnSpc> vertical-sink risk on centered or tight-height single-paragraph boxes
- Explicit font uniformity check (optional --require-font, e.g. 'Microsoft YaHei')
- User placeholder preservation check (counts '待补充' / '配图占位' boxes; optional --expect-placeholders)
- Stale / forbidden terms across BOTH visible slide XML and speaker notesSlides
"""

from __future__ import annotations

import argparse
import posixpath
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = {
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "p14": "http://schemas.microsoft.com/office/powerpoint/2010/main",
}

REPO_URL_RE = re.compile(r"(https?://)?(github\.com|gitlab\.[a-z0-9.-]+)/\S+", re.IGNORECASE)
PLACEHOLDER_RE = re.compile(r"(待补充|配图占位)")


def resolve_rel_target(rels_path: str, target: str) -> str:
    """Resolve a relative OOXML relationship Target against its owning part directory."""
    # e.g. ppt/slides/_rels/slide1.xml.rels -> base dir ppt/slides
    base_dir = posixpath.dirname(posixpath.dirname(rels_path))
    if target.startswith("/"):
        return target.lstrip("/")
    return posixpath.normpath(posixpath.join(base_dir, target))


def audit_pptx(
    pptx_path: str,
    expected_slides: int | None,
    expected_videos: list[int],
    forbid_terms: list[str],
    require_font: str | None,
    expect_placeholders: int | None,
    check_page_stamps: bool,
    check_repo_urls: bool,
) -> int:
    issues: list[str] = []
    videos_found: list[tuple[int, dict[str, bool]]] = []
    lnspc_risks = 0
    broken_links = 0
    placeholder_hits = 0
    non_matching_fonts: dict[str, int] = {}

    with zipfile.ZipFile(pptx_path, "r") as z:
        all_names = set(z.namelist())
        bad_xml: list[tuple[str, str]] = []
        for name in all_names:
            if name.endswith(".xml") or name.endswith(".rels"):
                try:
                    ET.fromstring(z.read(name))
                except Exception as exc:
                    bad_xml.append((name, str(exc)))
        if bad_xml:
            issues.append(f"Bad XML files ({len(bad_xml)}): {bad_xml[:5]}")

        # Verify MP4 entries are uncompressed (ZIP_STORED == 0)
        for info in z.infolist():
            if info.filename.lower().endswith(".mp4") and info.compress_type != zipfile.ZIP_STORED:
                issues.append(f"MP4 not ZIP_STORED (compress_type={info.compress_type}): {info.filename}")

        if any(n.lower().endswith(".mp4") for n in all_names):
            ct_root = ET.fromstring(z.read("[Content_Types].xml"))
            has_mp4_ct = any(
                el.tag.endswith("}Default") and el.attrib.get("Extension", "").lower() == "mp4"
                for el in ct_root
            )
            if not has_mp4_ct:
                issues.append("[Content_Types].xml missing Default Extension='mp4'")

        pres = ET.fromstring(z.read("ppt/presentation.xml"))
        pres_rels = ET.fromstring(z.read("ppt/_rels/presentation.xml.rels"))
        rmap = {rel.attrib["Id"]: rel.attrib["Target"] for rel in pres_rels}
        sld_ids = pres.findall(".//p:sldIdLst/p:sldId", NS)
        total = len(sld_ids)

        if expected_slides is not None and total != expected_slides:
            issues.append(f"Slide count mismatch: expected {expected_slides}, got {total}")

        for idx, sld in enumerate(sld_ids, 1):
            rid = sld.attrib[f"{{{NS['r']}}}id"]
            target = rmap[rid].lstrip("/")
            if not target.startswith("ppt/"):
                target = "ppt/" + target
            if target not in all_names:
                broken_links += 1
                issues.append(f"P{idx:02d} slide target missing from archive: {target}")
                continue

            root = ET.fromstring(z.read(target))
            texts = [t.text for t in root.findall(".//a:t", NS) if t.text]
            full_text = " ".join(texts)

            placeholder_hits += len(PLACEHOLDER_RE.findall(full_text))

            if check_page_stamps and idx > 1:
                expected_stamp = f"{idx:02d} / {total}"
                if expected_stamp not in full_text:
                    issues.append(f"P{idx:02d} missing page stamp {expected_stamp!r}")

            if check_repo_urls:
                m = REPO_URL_RE.search(full_text)
                if m:
                    issues.append(f"P{idx:02d} visible slide contains repo URL: {m.group(0)!r}")

            for term in forbid_terms:
                if term in full_text:
                    issues.append(f"P{idx:02d} slide text contains forbidden term {term!r}")

            # Explicit font uniformity check
            if require_font:
                for tag_name in ("latin", "ea", "cs"):
                    for f_el in root.findall(f".//a:{tag_name}", NS):
                        tf = f_el.attrib.get("typeface", "").strip()
                        if not tf or tf.startswith("+"):
                            continue
                        if tf != require_font:
                            non_matching_fonts[tf] = non_matching_fonts.get(tf, 0) + 1

            # Single-line <a:lnSpc> vertical-sink risk check (centered OR tight-height box)
            for sp in root.findall(".//p:sp", NS):
                tx_body = sp.find("p:txBody", NS)
                if tx_body is None:
                    continue
                paras = tx_body.findall("a:p", NS)
                if len(paras) != 1:
                    continue
                p_pr = paras[0].find("a:pPr", NS)
                if p_pr is None or p_pr.find("a:lnSpc", NS) is None:
                    continue
                p_txt = "".join(t.text or "" for t in paras[0].findall(".//a:t", NS)).strip()
                if not p_txt:
                    continue
                body_pr = tx_body.find("a:bodyPr", NS)
                is_ctr = body_pr is not None and body_pr.attrib.get("anchor") == "ctr"
                ext = sp.find(".//p:spPr/a:xfrm/a:ext", NS)
                cy = int(ext.attrib.get("cy", "0")) if ext is not None else 0
                rpr = paras[0].find(".//a:rPr", NS)
                sz_hundredths = int(rpr.attrib.get("sz", "1800")) if rpr is not None and rpr.attrib.get("sz") else 1800
                # 1 pt = 12700 EMU; sz is in hundredths of a point -> sz * 127 EMU
                is_tight = cy > 0 and cy <= int(sz_hundredths * 127 * 2.15)
                if (is_ctr and len(p_txt) <= 24) or (is_tight and len(p_txt) <= 32):
                    lnspc_risks += 1

            # Relationship target integrity + speaker notes check
            rels_path = target.replace("ppt/slides/", "ppt/slides/_rels/") + ".rels"
            if rels_path in all_names:
                srels = ET.fromstring(z.read(rels_path))
                for rel in srels:
                    if rel.attrib.get("TargetMode") == "External":
                        continue
                    rel_tgt = rel.attrib.get("Target", "")
                    if not rel_tgt:
                        continue
                    resolved = resolve_rel_target(rels_path, rel_tgt)
                    if resolved not in all_names:
                        broken_links += 1
                        issues.append(f"P{idx:02d} broken relationship target: {rel_tgt} -> {resolved}")
                    elif rel.attrib.get("Type", "").endswith("/notesSlide"):
                        nroot = ET.fromstring(z.read(resolved))
                        ntext = " ".join(t.text for t in nroot.findall(".//a:t", NS) if t.text)
                        for term in forbid_terms:
                            if term in ntext:
                                issues.append(f"P{idx:02d} speaker notes contain forbidden term {term!r}")

            # Video structure & hlinkClick child-ordering check
            has_vf = root.find(".//a:videoFile", NS) is not None
            has_p14 = root.find(".//p14:media", NS) is not None
            has_timing = root.find(".//p:timing", NS) is not None
            has_hl = False
            hlink_order_ok = True
            for cnvpr in root.findall(".//p:pic/p:nvPicPr/p:cNvPr", NS):
                children = [el.tag.split("}")[-1] for el in list(cnvpr)]
                for el in cnvpr.findall("a:hlinkClick", NS):
                    if "ppaction://media" in el.attrib.get("action", ""):
                        has_hl = True
                        if "extLst" in children and children.index("hlinkClick") > children.index("extLst"):
                            hlink_order_ok = False
            if has_vf or has_p14:
                info = {
                    "hlink": has_hl,
                    "hlinkOrderOk": hlink_order_ok,
                    "videoFile": has_vf,
                    "p14media": has_p14,
                    "timing": has_timing,
                }
                videos_found.append((idx, info))
                if not all(info.values()):
                    issues.append(f"P{idx:02d} incomplete video OOXML: {info}")

        found_video_slides = [v[0] for v in videos_found]
        for exp_v in expected_videos:
            if exp_v not in found_video_slides:
                issues.append(f"Expected embedded video missing on P{exp_v:02d}")

        if require_font and non_matching_fonts:
            issues.append(f"Non-{require_font} explicit fonts found: {non_matching_fonts}")

        if expect_placeholders is not None and placeholder_hits != expect_placeholders:
            issues.append(
                f"Placeholder count changed: expected {expect_placeholders}, found {placeholder_hits}"
            )

    print(
        f"AUDIT SUMMARY: BadXML={len(bad_xml)} Slides={total} Videos={found_video_slides} "
        f"BrokenLinks={broken_links} LnSpcRisk={lnspc_risks} Placeholders={placeholder_hits} Issues={len(issues)}"
    )
    for vid_idx, vinfo in videos_found:
        print(f"  Video P{vid_idx:02d}: {vinfo}")
    for iss in issues:
        print(f"  [ISSUE] {iss}")

    return 0 if not issues else 1


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit an IDRL PPTX deck for OOXML, media, font, and consistency invariants.")
    parser.add_argument("pptx", help="Path to the .pptx file")
    parser.add_argument("--expected-slides", type=int, default=None, help="Expected total slide count")
    parser.add_argument("--expected-videos", type=int, nargs="*", default=[], help="1-based slide numbers expected to embed video")
    parser.add_argument("--forbid", action="append", default=[], help="Stale or forbidden term to flag in slides and notes (repeatable)")
    parser.add_argument("--require-font", default=None, help="Require every explicit font face to match this family (e.g. 'Microsoft YaHei')")
    parser.add_argument("--expect-placeholders", type=int, default=None, help="Expected count of '待补充/配图占位' markers to verify untouched placeholders")
    parser.add_argument("--no-page-stamps", action="store_true", help="Skip checking 'NN / TOTAL' page footer stamps")
    parser.add_argument("--allow-repo-urls", action="store_true", help="Allow GitHub/GitLab URLs on visible slides")
    args = parser.parse_args()

    code = audit_pptx(
        pptx_path=args.pptx,
        expected_slides=args.expected_slides,
        expected_videos=args.expected_videos,
        forbid_terms=args.forbid,
        require_font=args.require_font,
        expect_placeholders=args.expect_placeholders,
        check_page_stamps=not args.no_page_stamps,
        check_repo_urls=not args.allow_repo_urls,
    )
    sys.exit(code)


if __name__ == "__main__":
    main()
