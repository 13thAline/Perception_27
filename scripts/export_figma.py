"""Export the page as layered SVGs for Figma (File > Import, or drag the .svg in).
Usage (from the project root, with `npm run dev` running on port 5173;
needs: pip install playwright pillow numpy, then playwright install chromium):
    python scripts/export_figma.py
Writes figma/perception-desktop.svg and figma/perception-mobile.svg, plus each layer as a PNG
in figma/layers-*/. Every visual layer is rendered on its own exactly as the page draws it
(masks, lighting, WebGL bends) and cropped; text stays live text; the logo is vector.
"""
import base64, io, pathlib, re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

URL = 'http://localhost:5173/'
OUT = pathlib.Path('figma')

# (layer name, elements to show, elements inside them to keep hidden), back to front
LAYERS = [
    ('Sky', '.sky', None),
    ('Moon halo', '.halo', None),
    ('Moon', '.moon', None),
    ('Clouds high', '.cloud-a', None),
    ('Mountains', '.mountains', None),
    ('Clouds low', '.cloud-b', None),
    ('Fog far', '.fog-far', None),
    ('Pagoda hill', '.pagoda', None),
    ('Torii', '.torii', None),
    ('Fog near', '.fog-near', None),
    ('Rock ridge', '.ridge', None),
    ('Samurai contact shadow', '.samurai', '.samurai > *'),
    ('Samurai body', '.samurai .body', None),
    ('Samurai cloak', '.samurai .cloak', None),
    ('Shade', '.shade', None),
    ('Grass left', '.grass-left', None),
    ('Lantern left glow', '.torch-left .light', None),
    ('Lantern left', '.torch-left img', None),
    ('Lantern right glow', '.torch-right .light', None),
    ('Lantern right', '.torch-right img', None),
    ('Grass right', '.grass-right', None),
    ('Maple branch', '.branch', None),
    ('Falling leaves', '.leaves', None),
]

ISOLATE = '''
html, body, #root, .hero { background: transparent !important; }
.scene, .scene *, .copy, .copy *, .skip { visibility: hidden !important; }
.__show, .__show * { visibility: visible !important; }
.__hide, .__hide * { visibility: hidden !important; }
'''

# text pieces: element, and whether to take only its own first text node
TEXT_JS = r'''() => {
  const pieces = []
  const opacityOf = (el) => { let o = 1; for (; el; el = el.parentElement) o *= +getComputedStyle(el).opacity; return o }
  const add = (name, node, el) => {
    const text = node.textContent.trim(); if (!text) return
    const r = document.createRange(); r.selectNodeContents(node)
    const rects = [...r.getClientRects()].filter(q => q.width > 0)
    const mark = document.createElement('span'); mark.style.cssText = 'display:inline-block;width:0;height:0'
    node.parentNode.insertBefore(mark, node)
    const baseline = mark.getBoundingClientRect().bottom; mark.remove()
    const s = getComputedStyle(el)
    pieces.push({ name, text: s.textTransform === 'uppercase' ? text.toUpperCase() : text,
      x: rects[0].left, y: baseline, lines: rects.length,
      family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), size: parseFloat(s.fontSize),
      weight: s.fontWeight, spacing: parseFloat(s.letterSpacing) || 0, color: s.color, opacity: opacityOf(el) })
  }
  const h = document.querySelector('.headline')
  add('The future', h.firstChild, h)
  add('awaits.', h.querySelector('span').firstChild, h.querySelector('span'))
  for (const [n, sel] of [['Subtitle', '.subtitle'], ['Tagline', '.tagline'], ['Coming soon', '.soon'], ['Place', '.place']]) {
    const el = document.querySelector(sel); add(n, el.firstChild, el)
  }
  // gold rule above the tagline (a ::before)
  const t = document.querySelector('.tagline'), tr = t.getBoundingClientRect(), b = getComputedStyle(t, '::before')
  const w = parseFloat(b.width)
  let x = tr.left + parseFloat(b.left); if (b.translate.startsWith('-50%')) x -= w / 2
  const rule = { x, y: tr.top + parseFloat(b.top), w, h: parseFloat(b.height), color: b.backgroundColor }
  const lr = document.querySelector('.wordmark img').getBoundingClientRect()
  return { pieces, rule, logo: { x: lr.left, y: lr.top, w: lr.width, h: lr.height } }
}'''


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def slug(s):
    return re.sub(r'[^A-Za-z0-9]+', '-', s).strip('-')


def logo_group(box):
    svg = pathlib.Path('public/wordmark.svg').read_text(encoding='utf-8')
    vw = float(re.search(r'viewBox="0 0 ([\d.]+)', svg).group(1))
    inner = re.search(r'<defs>.*</svg>', svg, re.S).group(0)[:-len('</svg>')]
    inner = inner.replace('id="ink"', 'id="logo-ink"').replace('url(#ink)', 'url(#logo-ink)')
    k = box['w'] / vw
    return (f'<g id="PERCEPTION-logo" filter="url(#logo-shadow)" '
            f'transform="translate({box["x"]:.2f} {box["y"]:.2f}) scale({k:.5f})">{inner}</g>')


def export(page, name, w, h, scale):
    page.set_viewport_size({'width': w, 'height': h})
    page.goto(URL)
    page.wait_for_function('document.fonts.status === "loaded" && window.__wind')
    page.keyboard.press('Escape')            # skip the intro
    page.wait_for_timeout(4000)               # let the scene settle into its final state
    page.evaluate('window.__stopWind()')      # freeze wind, clouds, flames and leaves
    page.wait_for_timeout(300)
    data = page.evaluate(TEXT_JS)
    page.add_style_tag(content=ISOLATE)

    folder = OUT / f'layers-{name}'; folder.mkdir(parents=True, exist_ok=True)
    images = []
    for i, (label, show, hide) in enumerate(LAYERS):
        page.evaluate('([s, h]) => { document.querySelectorAll(s).forEach(e => e.classList.add("__show"));'
                      ' if (h) document.querySelectorAll(h).forEach(e => e.classList.add("__hide")) }', [show, hide])
        png = page.screenshot(omit_background=True)
        page.evaluate('() => document.querySelectorAll(".__show, .__hide").forEach(e => e.classList.remove("__show", "__hide"))')
        im = Image.open(io.BytesIO(png)).convert('RGBA')
        box = im.getchannel('A').point(lambda v: 255 if v > 1 else 0).getbbox()
        if not box:
            print(f'  {label}: empty, skipped'); continue
        im = im.crop(box)
        im.save(folder / f'{i + 1:02d} {label}.png')
        opaque = im.getchannel('A').getextrema()[0] == 255
        buf = io.BytesIO()
        if opaque: im.convert('RGB').save(buf, 'JPEG', quality=92); mime = 'jpeg'
        else: im.save(buf, 'PNG', optimize=True); mime = 'png'
        x, y, x2, y2 = (v / scale for v in box)
        images.append(f'<image id="{slug(label)}" x="{x:.2f}" y="{y:.2f}" width="{x2 - x:.2f}" height="{y2 - y:.2f}" '
                      f'href="data:image/{mime};base64,{base64.b64encode(buf.getvalue()).decode()}"/>')

    texts = []
    for p in data['pieces']:
        if p['lines'] > 1: print(f'  warning: "{p["text"]}" wraps onto {p["lines"]} lines')
        op = f' opacity="{p["opacity"]:.2f}"' if p['opacity'] < 1 else ''
        texts.append(f'<text id="{slug(p["name"])}" x="{p["x"]:.2f}" y="{p["y"]:.2f}" font-family="{p["family"]}" '
                     f'font-size="{p["size"]:.2f}" font-weight="{p["weight"]}" letter-spacing="{p["spacing"]:.2f}" '
                     f'fill="{p["color"]}"{op}>{esc(p["text"])}</text>')
    r = data['rule']
    rule = f'<rect id="Gold-rule" x="{r["x"]:.2f}" y="{r["y"]:.2f}" width="{r["w"]:.2f}" height="{r["h"]:.2f}" fill="{r["color"]}"/>'

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
<defs>
  <clipPath id="frame"><rect width="{w}" height="{h}"/></clipPath>
  <filter id="text-shadow" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dx="0" dy="2" stdDeviation="9" flood-color="#000" flood-opacity="0.8"/></filter>
  <filter id="logo-shadow" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="7" flood-color="#000" flood-opacity="0.85"/></filter>
</defs>
<g id="PERCEPTION-2027-{name}" clip-path="url(#frame)">
<rect id="Background" width="{w}" height="{h}" fill="#171413"/>
<g id="Scene">
{chr(10).join(images)}
</g>
<g id="Copy" filter="url(#text-shadow)">
{texts[0]}
{texts[1]}
{logo_group(data["logo"])}
{chr(10).join(texts[2:])}
{rule}
</g>
</g>
</svg>
'''
    path = OUT / f'perception-{name}.svg'
    path.write_text(svg, encoding='utf-8')
    print(f'{path}: {len(images)} image layers, {len(texts)} text layers, {path.stat().st_size / 1e6:.1f} MB')


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'])
    for name, w, h, scale in [('desktop', 1920, 1080, 1), ('mobile', 390, 844, 3)]:
        page = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
        export(page, name, w, h, scale)
        page.close()
    browser.close()
