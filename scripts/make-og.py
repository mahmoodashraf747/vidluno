"""Regenerate the two Open Graph cards with the new brand name.

Same design as the originals: dark field, violet glow, rounded frame, logo tile
with a play mark, a letter-spaced wordmark, a two-line headline, a grey subline
and platform pills. English card is left-aligned, Arabic card is right-aligned.
"""

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (5, 4, 9)
VIOLET = (168, 85, 247)
VIOLET_DEEP = (124, 58, 237)
GREY = (150, 150, 165)
WHITE = (245, 245, 250)

LATIN_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ARABIC_BOLD = "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf"
try:
    ImageFont.truetype(ARABIC_BOLD, 20)
except OSError:
    ARABIC_BOLD = "/usr/share/fonts/truetype/noto/NotoKufiArabic-Bold.ttf"

RAQM = ImageFont.Layout.RAQM


def base():
    """Dark field with two soft violet blooms, computed per pixel with numpy so
    there is no seam anywhere: each bloom is a gaussian falloff over the whole
    canvas."""
    import numpy as np

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    canvas = np.zeros((H, W, 3), dtype=np.float32)
    canvas[:] = np.array(BG, dtype=np.float32)

    for color, (cx, cy), strength, radius in [
        ((86, 33, 168), (1080, 60), 1.00, 520),
        ((126, 45, 235), (940, 500), 0.55, 460),
        ((20, 120, 116), (90, 650), 0.28, 430),
    ]:
        d2 = ((xx - cx) ** 2 + (yy - cy) ** 2) / (radius * radius)
        w = np.exp(-d2 * 1.6) * strength
        w = np.clip(w, 0.0, 1.0)[..., None]
        canvas = canvas * (1 - w) + np.array(color, dtype=np.float32) * w

    return Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), "RGB")


def frame(draw):
    draw.rounded_rectangle([26, 26, W - 26, H - 26], radius=36, outline=(255, 255, 255, 30), width=2)


def logo_tile(img, x, y, s=76):
    tile = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=20, fill=(139, 92, 246, 255))
    d.polygon([(s * 0.38, s * 0.28), (s * 0.38, s * 0.72), (s * 0.72, s * 0.5)], fill=(255, 255, 255, 255))
    img.paste(tile, (x, y), tile)


def wordmark(draw, right_edge=None, left_edge=None, top=78):
    """VID in white, KANO in violet, wide letter spacing, like the old card."""
    f = ImageFont.truetype(LATIN_BOLD, 34)
    parts = [("V", WHITE), ("I", WHITE), ("D", WHITE), ("K", VIOLET), ("A", VIOLET), ("N", VIOLET), ("O", VIOLET)]
    gap = 12
    widths = [draw.textlength(ch, font=f) for ch, _ in parts]
    total = sum(widths) + gap * (len(parts) - 1)
    x = left_edge if left_edge is not None else right_edge - total
    for (ch, color), w in zip(parts, widths):
        draw.text((x, top), ch, font=f, fill=color)
        x += w + gap


def pills(draw, labels, rtl=False, font_size=26, bottom=520):
    f = ImageFont.truetype(ARABIC_BOLD if rtl else LATIN_BOLD, font_size, layout_engine=RAQM)
    pad_x, pad_y, gap = 26, 12, 12
    boxes = []
    for text in labels:
        tw = draw.textlength(text, font=f)
        boxes.append((text, tw + pad_x * 2))
    total = sum(w for _, w in boxes) + gap * (len(boxes) - 1)
    x = (W - total) / 2 if rtl else 88
    for text, w in boxes:
        draw.rounded_rectangle([x, bottom, x + w, bottom + 52], radius=26, outline=(255, 255, 255, 45), width=2)
        tw = draw.textlength(text, font=f)
        draw.text((x + (w - tw) / 2, bottom + 11), text, font=f, fill=(225, 225, 235), layout_engine=RAQM)
        x += w + gap


def card_en(path):
    img = base()
    d = ImageDraw.Draw(img)
    frame(d)
    logo_tile(img, 88, 62)
    wordmark(d, left_edge=186, top=80)
    d = ImageDraw.Draw(img)
    d.text((88, 232), "Download Videos", font=ImageFont.truetype(LATIN_BOLD, 78), fill=WHITE)
    d.text((88, 322), "Easily and Quickly", font=ImageFont.truetype(LATIN_BOLD, 78), fill=(178, 120, 250))
    sub = ImageFont.truetype(LATIN_BOLD, 27)
    d.text((88, 448), "Public videos from TikTok, Instagram, Facebook,", font=sub, fill=GREY)
    d.text((88, 484), "X and Pinterest. No account, no app, no clutter.", font=sub, fill=GREY)
    pills(d, ["TikTok", "Instagram", "Facebook", "X", "Pinterest"], rtl=False, font_size=24, bottom=534)
    img.save(path, "PNG", optimize=True)
    print("wrote", path)


def card_ar(path):
    img = base()
    d = ImageDraw.Draw(img)
    frame(d)
    logo_tile(img, W - 88 - 76, 62)
    wordmark(d, right_edge=W - 88 - 76 - 26, top=80)
    d = ImageDraw.Draw(img)
    head = ImageFont.truetype(ARABIC_BOLD, 74, layout_engine=RAQM)
    right = W - 88
    for text, y, fill in [("حمّل الفيديوهات", 232, WHITE), ("بسهولة وسرعة", 322, (178, 120, 250))]:
        tw = d.textlength(text, font=head)
        d.text((right - tw, y), text, font=head, fill=fill, layout_engine=RAQM)
    sub = ImageFont.truetype(ARABIC_BOLD, 28, layout_engine=RAQM)
    for text, y in [
        ("فيديوهات عامة من تيك توك وإنستجرام وفيسبوك", 448),
        ("وإكس وبينترست. بدون حساب وبدون تطبيق.", 486),
    ]:
        tw = d.textlength(text, font=sub)
        d.text((right - tw, y), text, font=sub, fill=GREY, layout_engine=RAQM)
    # pills run right-to-left on the Arabic card
    f = ImageFont.truetype(ARABIC_BOLD, 24, layout_engine=RAQM)
    labels = ["تيك توك", "إنستجرام", "فيسبوك", "إكس", "بينترست"]
    widths = [d.textlength(t, font=f) + 52 for t in labels]
    total = sum(widths) + 12 * (len(widths) - 1)
    x = W - 88 - total
    for text, w in zip(labels, widths):
        d.rounded_rectangle([x, 534, x + w, 586], radius=26, outline=(255, 255, 255, 45), width=2)
        tw = d.textlength(text, font=f)
        d.text((x + (w - tw) / 2, 545), text, font=f, fill=(225, 225, 235), layout_engine=RAQM)
        x += w + 12
    img.save(path, "PNG", optimize=True)
    print("wrote", path)


if __name__ == "__main__":
    card_en("public/og/og-en.png")
    card_ar("public/og/og-ar.png")
