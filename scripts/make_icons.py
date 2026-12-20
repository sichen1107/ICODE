from PIL import Image, ImageDraw, ImageFilter
import math, os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "icons")
os.makedirs(OUT, exist_ok=True)
S = 1024
CX = CY = S // 2


def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def blend(base, top, alpha):
    alpha = max(0.0, min(1.0, alpha))
    return tuple(int(base[i] * (1 - alpha) + top[i] * alpha) for i in range(3))


def gradient_image(size, stops, diagonal=True):
    """stops: [(t, (r,g,b)), ...] sorted 0..1."""
    w, h = size
    img = Image.new("RGB", size)
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = (x * 0.56 + y * 0.44) / (w if w else 1)
            if not diagonal:
                t = y / max(1, h - 1)
            for i in range(len(stops) - 1):
                t0, c0 = stops[i]
                t1, c1 = stops[i + 1]
                if t <= t1 or i == len(stops) - 2:
                    tt = (t - t0) / (t1 - t0) if t1 > t0 else 0
                    px[x, y] = lerp(c0, c1, tt)
                    break
    return img


def mask_from_layer(layer):
    return layer.split()[-1]


def recolor(mask, color_or_image):
    if isinstance(color_or_image, tuple):
        layer = Image.new("RGBA", (S, S), color_or_image + (0,))
        layer.putalpha(mask)
        return layer
    grad = color_or_image.convert("RGBA")
    grad.putalpha(mask)
    return grad


def glow_of(layer, radius, gain=1.0):
    alpha = layer.split()[-1]
    if gain != 1.0:
        alpha = alpha.point(lambda v: min(255, int(v * gain)))
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius))
    out = Image.new("RGBA", layer.size, (255, 255, 255, 0))
    # keep layer's color while blurring alpha
    r, g, b = layer.split()[:3]
    out = Image.merge("RGBA", (r, g, b, alpha))
    return out


# ---------------------------------------------------------------- background
bg = Image.new("RGB", (S, S))
px = bg.load()
for y in range(S):
    for x in range(S):
        u = x / S
        v = y / S
        t = 0.58 * u + 0.42 * v
        if t < 0.46:
            c = lerp((6, 10, 34), (25, 24, 92), t / 0.46)
        elif t < 0.78:
            c = lerp((25, 24, 92), (13, 92, 132), (t - 0.46) / 0.32)
        else:
            c = lerp((13, 92, 132), (9, 63, 104), (t - 0.78) / 0.22)

        d1 = math.hypot(x - 850, y - 130) / 760.0
        c = blend(c, (168, 85, 247), max(0.0, 1 - d1) ** 2 * 0.62)
        d2 = math.hypot(x - 120, y - 890) / 800.0
        c = blend(c, (34, 211, 238), max(0.0, 1 - d2) ** 2 * 0.5)
        d3 = math.hypot(x - 130, y - 80) / 540.0
        c = blend(c, (251, 113, 133), max(0.0, 1 - d3) ** 2 * 0.34)
        px[x, y] = c

full = bg.convert("RGBA")

# soft diagonal light sweeps
sweep = Image.new("RGBA", (S, S), (0, 0, 0, 0))
sd = ImageDraw.Draw(sweep)
sd.polygon([(0, 720), (1024, 300), (1024, 470), (0, 900)], fill=(255, 255, 255, 12))
sd.polygon([(0, 160), (1024, 40), (1024, 100), (0, 230)], fill=(255, 255, 255, 10))
sweep = sweep.filter(ImageFilter.GaussianBlur(24))
full = Image.alpha_composite(full, sweep)

# small starfield dots
stars = Image.new("RGBA", (S, S), (0, 0, 0, 0))
st = ImageDraw.Draw(stars)
for i in range(34):
    a = (i * 137.508) % 360
    r = 290 + (i * 53) % 180
    x = CX + r * math.cos(math.radians(a))
    y = CY + r * math.sin(math.radians(a))
    rr = 1.6 + (i % 3) * 0.9
    alpha = 55 + (i % 4) * 28
    st.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(220, 242, 255, alpha))
stars = stars.filter(ImageFilter.GaussianBlur(0.8))
full = Image.alpha_composite(full, stars)

# ---------------------------------------------------------------- orbit ring
orbit = Image.new("RGBA", (S, S), (0, 0, 0, 0))
od = ImageDraw.Draw(orbit)
bbox = [148, 300, 876, 724]
od.ellipse(bbox, outline=(125, 232, 255, 160), width=16)
# warm arc on the upper-right section
arc = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ad = ImageDraw.Draw(arc)
ad.arc(bbox, start=286, end=356, fill=(255, 190, 110, 255), width=24)
# round caps for the warm arc
for ang in (286, 356):
    rad = math.radians(ang)
    px0 = CX + 364 * math.cos(rad)
    py0 = CY + 212 * math.sin(rad)
    ad.ellipse([px0 - 12, py0 - 12, px0 + 12, py0 + 12], fill=(255, 190, 110, 255))
orbit = Image.alpha_composite(orbit, arc)
orbit_glow = glow_of(orbit, 18, 0.9)
orbit_rot = orbit.rotate(-20, resample=Image.Resampling.BICUBIC, center=(CX, CY))
orbit_glow_rot = orbit_glow.rotate(-20, resample=Image.Resampling.BICUBIC, center=(CX, CY))
full = Image.alpha_composite(full, orbit_glow_rot)
full = Image.alpha_composite(full, orbit_rot)


def hex_points(cx, cy, radius, rot=-90):
    pts = []
    for k in range(6):
        a = math.radians(rot + 60 * k)
        pts.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    return pts


# ---------------------------------------------------------------- glass hexagon
outer_r = 294
inner_r = 266
outer_mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(outer_mask).polygon(hex_points(CX, CY, outer_r), fill=255)
inner_mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(inner_mask).polygon(hex_points(CX, CY, inner_r), fill=255)
border_mask = Image.eval(outer_mask, lambda v: v)
border_mask = Image.composite(Image.new("L", (S, S), 0), border_mask, inner_mask)

border_grad = gradient_image(
    (S, S),
    [(0.0, (103, 232, 249)), (0.42, (129, 140, 248)), (0.75, (192, 132, 252)), (1.0, (251, 146, 180))],
)
border_layer = recolor(border_mask, border_grad)
border_glow = glow_of(border_layer, 28, 1.15)
border_glow = Image.composite(border_glow, Image.new("RGBA", (S, S), (0, 0, 0, 0)), outer_mask.filter(ImageFilter.GaussianBlur(14)))
# keep glow local to the border by blurring the border layer itself
border_glow = glow_of(border_layer, 26, 1.2)
full = Image.alpha_composite(full, border_glow)
full = Image.alpha_composite(full, border_layer)

# inner dark glass fill
inner_grad = gradient_image(
    (S, S),
    [(0.0, (16, 24, 68)), (0.45, (11, 17, 50)), (1.0, (24, 20, 78))],
)
inner_layer = recolor(inner_mask, inner_grad)
inner_layer.putalpha(inner_mask.point(lambda v: int(v * 0.94)))
full = Image.alpha_composite(full, inner_layer)

# inner cyan/violet auras masked in the hexagon
aura = Image.new("RGBA", (S, S), (0, 0, 0, 0))
aur = ImageDraw.Draw(aura)
aur.ellipse([270, 560, 760, 880], fill=(34, 211, 238, 62))
aur.ellipse([560, 250, 850, 620], fill=(168, 85, 247, 62))
aura = aura.filter(ImageFilter.GaussianBlur(72))
aura.putalpha(Image.composite(aura.split()[-1], Image.new("L", (S, S), 0), inner_mask))
full = Image.alpha_composite(full, aura)

# inner top gloss
gloss = Image.new("RGBA", (S, S), (0, 0, 0, 0))
gl = ImageDraw.Draw(gloss)
gl.polygon([(270, 360), (512, 250), (760, 370), (512, 422)], fill=(255, 255, 255, 26))
gloss = gloss.filter(ImageFilter.GaussianBlur(18))
gloss.putalpha(Image.composite(gloss.split()[-1], Image.new("L", (S, S), 0), inner_mask))
full = Image.alpha_composite(full, gloss)

# ---------------------------------------------------------------- IC monogram
mono_mask = Image.new("L", (S, S), 0)
md = ImageDraw.Draw(mono_mask)
# I pillar
md.rounded_rectangle([341, 368, 415, 656], radius=37, fill=255)
# C ring (round caps created with circles along the arc)
c_cx, c_cy = 572, 512
c_r = 104
c_half = 34
for deg in range(42, 319, 2):
    rad = math.radians(deg)
    x = c_cx + c_r * math.cos(rad)
    y = c_cy + c_r * math.sin(rad)
    md.ellipse([x - c_half, y - c_half, x + c_half, y + c_half], fill=255)

mono_grad = gradient_image(
    (S, S),
    [(0.0, (255, 255, 255)), (0.42, (223, 247, 255)), (0.72, (165, 243, 252)), (1.0, (196, 181, 253))],
)
mono_layer = recolor(mono_mask, mono_grad)

# drop shadow + soft glow
shadow = Image.new("RGBA", (S, S), (2, 6, 23, 0))
shadow.putalpha(mono_mask.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.5)))
shadow = Image.composite(shadow, Image.new("RGBA", (S, S), (0, 0, 0, 0)), inner_mask)
full = Image.alpha_composite(full, Image.composite(shadow, Image.new("RGBA", (S, S), (0, 0, 0, 0)), Image.new("L", (S, S), 255)))
# shift shadow slightly down
shadow_shift = Image.new("RGBA", (S, S), (0, 0, 0, 0))
shadow_shift.paste((3, 8, 30, 120), (0, 12), mono_mask.filter(ImageFilter.GaussianBlur(14)))
full = Image.alpha_composite(full, Image.composite(shadow_shift, Image.new("RGBA", (S, S), (0, 0, 0, 0)), inner_mask))

mono_glow = Image.new("RGBA", (S, S), (125, 211, 252, 0))
mono_glow.putalpha(mono_mask.filter(ImageFilter.GaussianBlur(24)).point(lambda v: int(v * 0.55)))
full = Image.alpha_composite(full, mono_glow)
full = Image.alpha_composite(full, mono_layer)

# ---------------------------------------------------------------- sparkles
def draw_sparkle(layer, x, y, r, color=(255, 244, 214, 255)):
    d = ImageDraw.Draw(layer)
    d.polygon([(x, y - r), (x + r * 0.22, y - r * 0.22), (x + r, y),
               (x + r * 0.22, y + r * 0.22), (x, y + r),
               (x - r * 0.22, y + r * 0.22), (x - r, y),
               (x - r * 0.22, y - r * 0.22)], fill=color)

spark = Image.new("RGBA", (S, S), (0, 0, 0, 0))
draw_sparkle(spark, 754, 292, 46, (255, 246, 218, 255))
sp = ImageDraw.Draw(spark)
sp.ellipse([744, 282, 764, 302], fill=(255, 255, 255, 255))
spark_glow = spark.filter(ImageFilter.GaussianBlur(18))
spark_glow2 = spark.filter(ImageFilter.GaussianBlur(6))
full = Image.alpha_composite(full, spark_glow)
full = Image.alpha_composite(full, spark_glow2)
full = Image.alpha_composite(full, spark)
full_before_rim = full.copy()

tiny = Image.new("RGBA", (S, S), (0, 0, 0, 0))
td = ImageDraw.Draw(tiny)
td.ellipse([228, 704, 244, 720], fill=(125, 232, 255, 230))
td.ellipse([198, 698, 204, 704], fill=(255, 255, 255, 190))
td.ellipse([812, 646, 824, 658], fill=(251, 146, 180, 220))
tiny_glow = tiny.filter(ImageFilter.GaussianBlur(8))
full = Image.alpha_composite(full, tiny_glow)
full = Image.alpha_composite(full, tiny)

# ---------------------------------------------------------------- squircle mask & rim
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=232, fill=255)

# subtle glass rim highlight inside the squircle
rim = Image.new("RGBA", (S, S), (0, 0, 0, 0))
rd = ImageDraw.Draw(rim)
rd.rounded_rectangle([10, 10, S - 11, S - 11], radius=223, outline=(255, 255, 255, 40), width=8)
rim = rim.filter(ImageFilter.GaussianBlur(1.2))
rim.putalpha(Image.composite(rim.split()[-1], Image.new("L", (S, S), 0), mask))
full = Image.alpha_composite(full, rim)

squircle = Image.new("RGBA", (S, S), (0, 0, 0, 0))
squircle.paste(full, (0, 0), mask)

# ---------------------------------------------------------------- export
for size in (512, 192, 180):
    out = squircle.resize((size, size), Image.Resampling.LANCZOS)
    out.save(os.path.join(OUT, f"icon-{size}.png"), optimize=True)

# maskable: full-bleed background without the rounded rim, safe for circle/squircle crops
maskable = full_before_rim.convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
maskable.save(os.path.join(OUT, "icon-maskable-512.png"), optimize=True)
# also export a 1024 preview for docs/debug? not needed
print("IC monogram icons generated:", OUT)
