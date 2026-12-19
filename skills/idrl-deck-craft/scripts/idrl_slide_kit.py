"""Pure open-source, cross-platform IDRL VI presentation authoring kit (python-pptx + Pillow).

Works 100% offline on Windows, Kylin (银河麒麟), and Ubuntu Linux with ZERO proprietary runtimes.
Uses the exact same 1280x720 coordinate system, tokens, icons, and single-line lnSpc protection
as scripts/idrl-slide-kit.mjs.
"""

from __future__ import annotations

import io
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE_DASH_STYLE
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.opc.package import Part
from pptx.opc.packuri import PackURI
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Pt

SKILL_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = SKILL_ROOT / "assets"
FONT = "Microsoft YaHei"

_TOKENS = json.loads((ASSETS_DIR / "tokens.json").read_text(encoding="utf-8"))

C = {
    "navy": _TOKENS["brand"]["navy"],
    "blue": _TOKENS["brand"]["blue"],
    "cyan": _TOKENS["brand"]["cyan"],
    "navyOnDark": _TOKENS["brand"]["navyOnDark"],
    "white": _TOKENS["light"]["surface"],
    "bg": _TOKENS["light"]["background"],
    "pale": _TOKENS["light"]["surfaceSubtle"],
    "ink": _TOKENS["light"]["foreground"],
    "muted": _TOKENS["light"]["mutedForeground"],
    "cool": "#c7d6ea",
    "rule": _TOKENS["light"]["border"],
    "controlBorder": _TOKENS["light"]["controlBorder"],
    "accentBg": _TOKENS["light"]["accent"],
    "success": _TOKENS["light"]["success"],
    "successText": _TOKENS["light"]["successText"],
    "successBg": "#e4f2eb",
    "warning": _TOKENS["light"]["warning"],
    "warningText": _TOKENS["light"]["warningText"],
    "warningBg": "#f6eee2",
    "danger": _TOKENS["light"]["destructive"],
    "dangerText": _TOKENS["light"]["destructiveText"],
    "dangerBg": "#f8e8e9",
    "darkCard": "#2a4475",
    "darkRule": "#405780",
}

ASSETS = {
    "tokens": ASSETS_DIR / "tokens.json",
    "icons_index": ASSETS_DIR / "icons-index.json",
    "icons_dir": ASSETS_DIR / "icons",
    "logos_dir": ASSETS_DIR / "logos",
    "blank_template": ASSETS_DIR / "blank-idrl-16x9.pptx",
    "logo_light": ASSETS_DIR / "lockup-idrl.png",
    "logo_dark": ASSETS_DIR / "lockup-idrl-reverse.png",
    "watermark": ASSETS_DIR / "symbol-watermark-13pct.png",
}

_ALIGN_MAP = {
    "left": PP_ALIGN.LEFT,
    "center": PP_ALIGN.CENTER,
    "right": PP_ALIGN.RIGHT,
}
_VALIGN_MAP = {
    "top": MSO_ANCHOR.TOP,
    "middle": MSO_ANCHOR.MIDDLE,
    "bottom": MSO_ANCHOR.BOTTOM,
}


def px(value: float) -> Emu:
    """Convert 1280x720 canvas pixels to PowerPoint EMU (1 px = 9525 EMU at 96 DPI)."""
    return Emu(int(round(value * 9525)))


def rgb(hex_color: str) -> RGBColor:
    h = hex_color.lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _set_font_all_scripts(run_or_font: Any, typeface: str = FONT) -> None:
    """Set Latin, East Asian (<a:ea>), and Complex Script (<a:cs>) typefaces explicitly to Microsoft YaHei."""
    run_or_font.name = typeface
    rpr = run_or_font._element
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rpr.find(qn(tag))
        if el is None:
            el = parse_xml(f'<{tag} {nsdecls("a")} typeface="{typeface}"/>')
            rpr.append(el)
        else:
            el.set("typeface", typeface)


def load_icon_catalog() -> dict[str, Any]:
    return json.loads(ASSETS["icons_index"].read_text(encoding="utf-8"))


def load_icon(icon_id: str, color_hex: str = C["navy"]) -> str:
    clean = icon_id.removeprefix("icons/").removesuffix(".svg")
    raw = (ASSETS["icons_dir"] / f"{clean}.svg").read_text(encoding="utf-8")
    return raw.replace("currentColor", color_hex) if "currentColor" in raw else raw


def load_logo(logo_id: str, color_hex: str = C["navy"]) -> str:
    clean = logo_id.removeprefix("logo-").removeprefix("logos/").removesuffix(".svg")
    raw = (ASSETS["logos_dir"] / f"{clean}.svg").read_text(encoding="utf-8")
    return raw.replace("currentColor", color_hex) if "currentColor" in raw else raw


def open_blank_deck(template_path: Path | str | None = None) -> Presentation:
    """Create a 16:9 (1280x720) presentation bootstrapped from the bundled IDRL theme template."""
    tpl = Path(template_path) if template_path else ASSETS["blank_template"]
    if tpl.is_file():
        prs = Presentation(str(tpl))
        # Remove bootstrap blank slide cleanly
        sld_id_lst = prs.slides._sldIdLst
        for sld_id in list(sld_id_lst):
            r_id = sld_id.rId
            prs.part.drop_rel(r_id)
            sld_id_lst.remove(sld_id)
        return prs
    prs = Presentation()
    prs.slide_width = px(1280)
    prs.slide_height = px(720)
    return prs


def add_blank_slide(prs: Presentation):
    """Append a blank slide using the cleanest empty layout available."""
    layout = prs.slide_layouts[6] if len(prs.slide_layouts) > 6 else prs.slide_layouts[-1]
    return prs.slides.add_slide(layout)


def set_slide_bg(slide, hex_color: str) -> None:
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = rgb(hex_color)


def set_speaker_notes(slide, notes_text: str) -> None:
    if not notes_text:
        return
    ns = slide.notes_slide
    tf = ns.notes_text_frame
    tf.text = notes_text


def _est_line_width(s: str, font_size: float) -> float:
    return sum(font_size * 1.02 if ord(ch) > 127 else font_size * 0.56 for ch in s)


def text(
    slide,
    content: str,
    x: float,
    y: float,
    w: float,
    h: float,
    size: float = 18.0,
    color: str = C["ink"],
    bold: bool = False,
    align: str = "left",
    vertical_alignment: str = "top",
    line_spacing: float | None = None,
    spacing_after: float | None = None,
):
    """Add a Microsoft YaHei textbox with PowerPoint single-line lnSpc vertical-sink protection."""
    tb = slide.shapes.add_textbox(px(x), px(y), px(w), px(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Emu(0)
    tf.vertical_anchor = _VALIGN_MAP.get(vertical_alignment, MSO_ANCHOR.TOP)

    is_light = color in (C["muted"], C["cool"])
    lines = content.split("\n")
    wraps = len(lines) > 1 or _est_line_width(content, size) > w * 0.94
    is_single_line_box = vertical_alignment == "middle" or h <= size * 2.15
    apply_ls = None
    if wraps and not is_single_line_box:
        ls = min(line_spacing, 1.26) if line_spacing is not None else (1.24 if is_light else 1.20)
        if ls > 1.01:
            apply_ls = ls

    gap = spacing_after if spacing_after is not None else ((6 if is_light else 5) if size <= 15.5 else 0)

    for idx, line_txt in enumerate(lines):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = _ALIGN_MAP.get(align, PP_ALIGN.LEFT)
        if apply_ls is not None:
            p.line_spacing = apply_ls
        if len(lines) > 1 and idx < len(lines) - 1 and gap > 0:
            p.space_after = Pt(gap * 0.75)
        run = p.add_run()
        run.text = line_txt
        # Canvas coordinates use 96-DPI px (1280x720 == 13.333x7.5 in); 1 px = 0.75 pt in PowerPoint
        run.font.size = Pt(int(size * 1.5 + 0.5) / 2)
        run.font.bold = bold
        run.font.color.rgb = rgb(color)
        _set_font_all_scripts(run.font, FONT)
    return tb


def rect(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    fill: str,
    line: str = "none",
    radius: float = 0,
    line_width: float = 1.0,
    line_style: str = "solid",
):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius > 0 else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, px(x), px(y), px(w), px(h))
    shp.shadow.inherit = False
    if radius > 0 and min(w, h) > 0:
        shp.adjustments[0] = min(0.5, radius / min(w, h))
    if fill == "none":
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = rgb(fill)
    if line == "none" or line_width <= 0:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = rgb(line)
        shp.line.width = Pt(line_width * 0.75)
        if line_style == "dashed":
            shp.line.dash_style = MSO_LINE_DASH_STYLE.DASH
    return shp


def panel(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    fill: str = C["pale"],
    line_color: str | None = None,
    radius: float = 12,
    line_width: float = 1.0,
):
    border = line_color if line_color is not None else (C["rule"] if fill in (C["pale"], C["white"], C["bg"]) else "none")
    return rect(slide, x, y, w, h, fill, border, radius, line_width)


def badge(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    label: str,
    bg: str = C["accentBg"],
    fg: str = C["navy"],
    size: float = 12.5,
):
    rect(slide, x, y, w, h, bg, "none", min(6, int(h // 2)))
    text(slide, label, x + 4, y, w - 8, h, size=size, color=fg, bold=True, align="center", vertical_alignment="middle")


def _svg_fallback_png_bytes(svg_str: str, size_px: int = 128) -> bytes:
    """Produce a crisp PNG fallback for Office 2016/legacy viewers; uses cairosvg if present, else transparent PNG."""
    try:
        import cairosvg  # type: ignore

        return cairosvg.svg2png(bytestring=svg_str.encode("utf-8"), output_width=size_px, output_height=size_px)
    except Exception:
        img = Image.new("RGBA", (size_px, size_px), (0, 0, 0, 0))
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        return buf.getvalue()


_SVG_COUNTER = 0


def add_svg(slide, svg_str: str, x: float, y: float, w: float, h: float):
    """Embed a true vector SVG into a slide via OOXML <asvg:svgBlip> (PowerPoint 2019+/365/WPS/LibreOffice native)."""
    global _SVG_COUNTER
    _SVG_COUNTER += 1
    png_bytes = _svg_fallback_png_bytes(svg_str, size_px=max(64, int(max(w, h) * 2)))
    pic = slide.shapes.add_picture(io.BytesIO(png_bytes), px(x), px(y), px(w), px(h))

    svg_part_name = PackURI(f"/ppt/media/idrl_vec_{_SVG_COUNTER:04d}.svg")
    svg_part = Part(svg_part_name, "image/svg+xml", slide.part.package, svg_str.encode("utf-8"))
    svg_rid = slide.part.relate_to(svg_part, RT.IMAGE)

    blip = pic._element.blipFill.blip
    ext_lst = blip.find(qn("a:extLst"))
    if ext_lst is None:
        ext_lst = parse_xml(f'<a:extLst {nsdecls("a")}/>')
        blip.append(ext_lst)
    svg_ext = parse_xml(
        f'<a:ext {nsdecls("a")} uri="{{96DAC541-7B7A-43D3-8B79-37D633B846F1}}">'
        f'<asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" '
        f'{nsdecls("r")} r:embed="{svg_rid}"/>'
        f"</a:ext>"
    )
    ext_lst.append(svg_ext)
    return pic


def add_image_contain(slide, image_path: Path | str, x: float, y: float, w: float, h: float):
    """Place a raster image with aspect-ratio-preserving 'contain' fit inside (x, y, w, h)."""
    with Image.open(image_path) as im:
        iw, ih = im.size
    scale = min(w / iw, h / ih)
    dw, dh = iw * scale, ih * scale
    dx = x + (w - dw) / 2.0
    dy = y + (h - dh) / 2.0
    return slide.shapes.add_picture(str(image_path), px(dx), px(dy), px(dw), px(dh))


def icon_tile(
    slide,
    svg_str: str,
    x: float,
    y: float,
    size: float = 32,
    bg: str = C["white"],
    border: str = C["rule"],
    radius: float = 8,
):
    panel(slide, x, y, size, size, bg, border, radius)
    pad = round(size * 0.2)
    add_svg(slide, svg_str, x + pad, y + pad, size - pad * 2, size - pad * 2)


def foot(slide, content: str) -> None:
    text(slide, content, 64, 642, 1152, 26, size=13.8, color=C["muted"], align="left")


def screenshot_slot(slide, x: float, y: float, w: float, h: float, title: str, hint: str, ratio: str = "16:9") -> None:
    rect(slide, x, y, w, h, C["bg"], C["controlBorder"], radius=12, line_width=1.5, line_style="dashed")
    bw = min(164, w - 32)
    badge(slide, x + 18, y + 14, bw, 26, "待补充真实截图", C["accentBg"], C["navy"], 12.5)
    if w >= 260:
        text(slide, f"建议比例 {ratio}", x + w - 138, y + 17, 122, 20, size=11.5, color=C["muted"], align="right")
    mid_y = y + int(h * 0.44)
    text(slide, title, x + 20, mid_y - 12, w - 40, 28, size=16.5, color=C["navy"], bold=True, align="center")
    text(slide, hint, x + 24, mid_y + 22, w - 48, max(38, h - (mid_y - y) - 30), size=12.5, color=C["muted"], align="center")


def style_slide(
    slide,
    *,
    slide_num: int,
    total: int,
    section: str,
    title: str,
    sub: str,
    notes: str = "",
    footer_left: str = "IDRL · 智能设计与鲁棒学习  |  工作汇报",
) -> None:
    set_slide_bg(slide, C["white"])
    if ASSETS["logo_light"].is_file():
        add_image_contain(slide, ASSETS["logo_light"], 64, 30, 148, 45)
    text(slide, f"{section}  /  {slide_num:02d}", 880, 46, 336, 26, size=15, color=C["muted"], bold=True, align="right")
    rect(slide, 64, 94, 1152, 1, C["rule"])
    text(slide, title, 64, 110, 1152, 48, size=34, color=C["ink"], bold=True)
    text(slide, sub, 64, 160, 1152, 28, size=16.5, color=C["muted"])
    text(slide, footer_left, 64, 680, 960, 22, size=13, color=C["muted"])
    text(slide, f"{slide_num:02d} / {total}", 1130, 680, 86, 22, size=13, color=C["muted"], align="right")
    set_speaker_notes(slide, notes)


def kpi_card(
    slide,
    *,
    x: float,
    y: float,
    tag: str,
    metric: str,
    sub: str,
    w: float = 276,
    h: float = 106,
    dark: bool = False,
    bar: str = C["blue"],
    tag_bg: str = C["blue"],
    tag_fg: str = C["white"],
    icon_svg: str | None = None,
) -> None:
    panel(slide, x, y, w, h, C["navy"] if dark else C["pale"], "none" if dark else C["rule"], 10)
    rect(slide, x, y, w, 4, bar)
    badge(slide, x + 14, y + 12, min(112, w - 64), 22, tag, tag_bg, tag_fg, 11)
    if icon_svg:
        icon_tile(slide, icon_svg, x + w - 40, y + 10, 26, C["darkCard"] if dark else C["white"], C["darkRule"] if dark else C["rule"], 6)
    text(slide, metric, x + 14, y + 38, w - 28, 28, size=19.5, color=C["white"] if dark else C["navy"], bold=True)
    text(slide, sub, x + 14, y + 68, w - 28, max(28, h - 72), size=11.2, color=C["cool"] if dark else C["muted"], line_spacing=1.22)


def save_deck(prs: Presentation, out_path: Path | str) -> Path:
    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(out))
    return out
