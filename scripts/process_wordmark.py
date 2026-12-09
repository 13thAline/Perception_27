"""Recolour the PERCEPTION logo for the dark scene.
Usage (from the project root, needs: pip install pillow numpy):
    python scripts/process_wordmark.py public/assets/PRCN27.png
The source has black letters and pagoda on a transparent background, with a red sun.
Black becomes a parchment-to-gold gradient (top to bottom); the red sun is kept, toned
slightly towards the site's vermilion. Writes public/assets/wordmark.webp, cropped tight.
"""
import sys
import numpy as np
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
a = np.asarray(im).astype(np.float32)
rgb, al = a[..., :3], a[..., 3:]

# how much of each pixel is red sun vs black ink (antialiased edges mix the two)
red = np.clip((rgb[..., 0] - np.maximum(rgb[..., 1], rgb[..., 2])) / 190, 0, 1)[..., None]

h = rgb.shape[0]
t = np.linspace(0, 1, h)[:, None, None]
top, bottom = np.array([236, 222, 190]), np.array([197, 160, 88])   # light parchment -> gold
ink = top * (1 - t) + bottom * t
sun = np.array([196, 40, 34])

out = ink * (1 - red) + sun * red
Image.fromarray(np.dstack([out, al]).astype(np.uint8), 'RGBA').save(
    'public/assets/wordmark.webp', quality=92, method=6)
print(im.size)
