"""Make brick-red copies of the yellow-branded truck images for the home page (-b suffix)."""
import colorsys, sys, pathlib
from PIL import Image

BRICK_H = 9 / 360          # brick red-orange hue
root = pathlib.Path(sys.argv[1])
for name in ("pl-truck.webp", "truck-side.webp", "truck-side-sm.webp"):
    im = Image.open(root / name).convert("RGBA")
    px = list(im.getdata()); out = []
    for r, g, b, a in px:
        if a:
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if 28 / 360 <= h <= 62 / 360 and s > .30 and v > .30:     # the yellow paint
                nr, ng, nb = colorsys.hsv_to_rgb(BRICK_H, min(1, s * 1.02), v * .84)
                r, g, b = round(nr * 255), round(ng * 255), round(nb * 255)
        out.append((r, g, b, a))
    im.putdata(out)
    dst = root / name.replace(".webp", "-b.webp")
    im.save(dst, quality=90, method=6)
    print(dst.name, im.size)
