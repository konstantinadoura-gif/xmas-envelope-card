# Bakes a soft drop shadow into the background baubles (CSS drop-shadow draws boxes on iPhone Safari).
import os
from PIL import Image, ImageFilter
IMG = os.path.join(os.path.dirname(__file__), '..', 'img')
for n in ['bauble-burgundy', 'bauble-gold', 'bauble-ivory']:
    im = Image.open(os.path.join(IMG, n + '.webp')).convert('RGBA')
    w, h = im.size; pad = 60
    out = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    a = im.getchannel('A').point(lambda v: v * 0.45)
    sh = Image.new('RGBA', im.size, (20, 3, 8, 0)); sh.putalpha(a)
    out.alpha_composite(sh, (pad, pad + 26))
    out = out.filter(ImageFilter.GaussianBlur(18))
    out.alpha_composite(im, (pad, pad))
    out = out.crop((pad, 0, pad + w, h + 2 * pad))   # same width as the original → the string stays centred
    out.save(os.path.join(IMG, n + '-sh.webp'), 'WEBP', quality=90, method=6)
    print(n, out.size)
