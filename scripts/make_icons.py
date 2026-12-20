from PIL import Image, ImageDraw, ImageFilter
import math, os, sys

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "icons")
os.makedirs(OUT, exist_ok=True)
S = 1024

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# --- diagonal gradient background (deep navy -> teal) ---
bg = Image.new("RGB", (S, S))
px = bg.load()
c1 = (6, 12, 28)
c2 = (10, 54, 68)
c3 = (18, 98, 105)
for y in range(S):
    for x in range(S):
        t = (x * 0.55 + y * 0.9) / (S * 1.45)
        col = lerp(c1, c2, min(1, t * 1.6)) if t < 0.62 else lerp(c2, c3, min(1, (t - 0.62) / 0.38))
        px[x, y] = col

# soft radial glow layers
glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([120, 80, 820, 780], fill=(45, 212, 191, 70))
gd.ellipse([520, 520, 1060, 1060], fill=(251, 146, 60, 50))
glow = glow.filter(ImageFilter.GaussianBlur(120))
img = Image.alpha_composite(bg.convert("RGBA"), glow)

# rounded squircle mask
mask = Image.new("L", (S, S), 0)
md = ImageDraw.Draw(mask)
radius = int(S * 0.235)
md.rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=255)
icon = Image.new("RGBA", (S, S), (0, 0, 0, 0))
icon.paste(img, (0, 0), mask)

d = ImageDraw.Draw(icon)

# delicate orbit ring + warm accent arc
d.ellipse([188, 188, 836, 836], outline=(94, 234, 212, 120), width=14)
d.arc([188, 188, 836, 836], start=300, end=398, fill=(251, 146, 60, 235), width=18)
# small sparkles
d.ellipse([765, 225, 805, 265], fill=(251, 191, 36, 255))
d.ellipse([206, 742, 230, 766], fill=(94, 234, 212, 220))

# code brackets, rounded-ish strokes
def stroke(points, color, width):
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.line(points, fill=color, width=width, joint="curve")
    r = width / 2
    for x, y in (points[0], points[-1], *points[1:-1]):
        ld.ellipse([x - r, y - r, x + r, y + r], fill=color)
    return layer

left = stroke([(384, 348), (250, 512), (384, 676)], (148, 233, 224, 255), 68)
right = stroke([(640, 348), (774, 512), (640, 676)], (253, 186, 116, 255), 68)
# glow behind brackets
br_glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
br_glow.alpha_composite(left)
br_glow.alpha_composite(right)
br_glow = br_glow.filter(ImageFilter.GaussianBlur(22))
icon = Image.alpha_composite(icon, br_glow)
icon.alpha_composite(left)
icon.alpha_composite(right)

# central stylized "I": luminous rounded pillar
pill = Image.new("RGBA", (S, S), (0, 0, 0, 0))
pd = ImageDraw.Draw(pill)
pd.rounded_rectangle([468, 304, 556, 720], radius=44, fill=(245, 250, 255, 255))
# inner soft cyan highlight
pd.rounded_rectangle([482, 320, 506, 704], radius=12, fill=(190, 242, 255, 255))
pill_glow = pill.filter(ImageFilter.GaussianBlur(24))
icon = Image.alpha_composite(icon, pill_glow)
icon.alpha_composite(pill)

# subtle specular top edge
sheen = Image.new("RGBA", (S, S), (0, 0, 0, 0))
sd = ImageDraw.Draw(sheen)
sd.arc([60, 60, 964, 964], start=200, end=340, fill=(255, 255, 255, 22), width=26)
sheen = sheen.filter(ImageFilter.GaussianBlur(18))
icon = Image.alpha_composite(icon, sheen)

# apply rounded mask again to remove any bleed
final = Image.new("RGBA", (S, S), (0, 0, 0, 0))
final.paste(icon, (0, 0), mask)

for size in (512, 192, 180):
    resized = final.resize((size, size), Image.Resampling.LANCZOS)
    out = os.path.join(OUT, f"icon-{size}.png")
    resized.save(out, optimize=True)
print("artistic ICODE icons generated:", OUT)
