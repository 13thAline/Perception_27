"""Trace the PERCEPTION logo into an SVG with the site's colours.
Usage (from the project root, needs: pip install pillow numpy opencv-python):
    python scripts/vectorize_wordmark.py public/assets/PRCN27.png
Writes public/wordmark.svg: the red sun as an exact circle, and the letters and pagoda as
traced paths on top with a parchment-to-gold gradient (same colours as process_wordmark.py).
The hairline gaps between the pagoda's tiers are closed, so it traces as one solid silhouette.
"""
import sys
import cv2
import numpy as np
from PIL import Image

UP = 4          # trace at 4x for smooth edges
EPS = 0.45      # simplification tolerance, in source pixels

im = Image.open(sys.argv[1]).convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
a = np.asarray(im).astype(np.float32)
w, h = im.size
alpha = a[..., 3] / 255
red = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) / 190, 0, 1)

# sun: the smallest circle around every clearly red pixel
ys, xs = np.nonzero((red > 0.6) & (alpha > 0.5))
(cx, cy), r = cv2.minEnclosingCircle(np.column_stack([xs, ys]).astype(np.float32))

# letters and pagoda: everything dark, traced from a smooth upscale
ink = alpha * (1 - red)
big = cv2.resize(ink, (w * UP, h * UP), interpolation=cv2.INTER_CUBIC)
mask = (big > 0.5).astype(np.uint8)
# close the hairline gaps between pagoda tiers, which trace as broken slivers
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((4 * UP, 1), np.uint8))
contours, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)

def path(c):
    c = cv2.approxPolyDP(c, EPS * UP, True).reshape(-1, 2) / UP
    if len(c) < 3:
        return ''
    pts = ' '.join(f'{x:.2f} {y:.2f}' for x, y in c)
    return f'M{pts}Z'

d = ''.join(path(c) for c in contours if cv2.contourArea(c) > 4 * UP * UP)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Perception">
  <title>Perception</title>
  <defs>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="{h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ecdebe"/>
      <stop offset="1" stop-color="#c5a058"/>
    </linearGradient>
  </defs>
  <circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r - 0.5:.2f}" fill="#c42822"/>
  <path fill="url(#ink)" fill-rule="evenodd" d="{d}"/>
</svg>
'''
open('public/wordmark.svg', 'w', encoding='utf-8').write(svg)
print(f'{w}x{h}, sun r={r:.1f}, {len(contours)} contours, {len(svg) // 1024} KB')
