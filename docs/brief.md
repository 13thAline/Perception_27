# PROJECT: PERCEPTION 2027 — CINEMATIC COMING SOON WEBSITE

Act as a senior creative frontend developer, motion designer and UI/UX engineer. Your task is to design and develop a highly immersive, cinematic, single-screen Coming Soon website for **PERCEPTION 2027**, the annual technical festival of Odisha University of Technology and Research (OUTR), Bhubaneswar.

This is not a conventional college fest landing page. The experience should feel like a cinematic scene from a Japanese samurai-era world, inspired by the atmospheric environments of Ghost of Tsushima, Japanese Edo-period aesthetics and the visual language of Demon Slayer.

The result should be premium, atmospheric, immersive and technically polished.

---

## 1. CORE CREATIVE DIRECTION

Theme: Japanese Edo-period / Samurai cinematic world.

Visual inspiration:
- Ghost of Tsushima: landscapes, atmospheric lighting, wind, pampas grass and samurai silhouettes.
- Demon Slayer: dramatic colour contrast and Japanese-inspired artistic details.
- Traditional Edo-period Japan: lanterns, mountain temples, architecture, maple trees and Japanese landscapes.

IMPORTANT: Use these as artistic inspiration. Do not reproduce copyrighted characters, logos, screenshots or exact game artwork.

Colour palette:
- Obsidian black: #171413
- Deep crimson: #591D20
- Vermilion: #B84932
- Parchment: #D5C5A2
- Antique gold: #C5A45B
- Dark charcoal: #24201C

Typography:
- Elegant serif display typography.
- Cinzel or Cormorant Garamond for headings.
- Inter or Manrope for supporting text.
- Japanese-inspired decorative typography only where appropriate.

The visual identity must remain dark, minimal and cinematic.

Do not include a festival logo. It has not been finalized yet. Use a temporary typographic PERCEPTION 2027 wordmark that can easily be replaced later.

---

## 2. WEBSITE STRUCTURE

Create a SINGLE-PAGE, FULL-VIEWPORT COMING SOON EXPERIENCE.

Critical requirement:
- The entire website must fit within one viewport.
- No vertical scrolling.
- No additional content sections below the hero.
- No scroll indicators.
- No scroll-triggered transitions.
- No unnecessary navigation menus.
- No conventional cards, feature grids or footer sections.

Use 100svh or an appropriate responsive viewport-height layout.

The composition should resemble an interactive cinematic movie poster.

### Hero composition

Background:
- A vast Japanese mountain landscape.
- A large full moon behind the mountains.
- Dark atmospheric clouds.
- Layers of mist and fog.
- Distant Japanese temple or castle silhouettes.
- Dark foreground vegetation.

Main subject:
- A lone samurai silhouette, viewed from behind.
- Positioned towards the right side of the screen.
- Standing on a rocky mountain ridge.
- Wearing a dark traditional samurai outfit.
- Long, loose clothing that can be animated to simulate wind.
- No recognizable existing fictional character.

Foreground:
- Pampas grass and vegetation.
- A few traditional Japanese lanterns or torches.
- Floating crimson maple leaves.

Text placement:
- Keep the left side relatively uncluttered for typography.
- Use negative space intelligently.
- Ensure the samurai remains visually prominent.

### Suggested text

THE FUTURE AWAITS.

PERCEPTION

ANNUAL TECHNOLOGY FESTIVAL · 2027

ANCIENT SPIRIT. FUTURE TECHNOLOGY.

COMING SOON

OUTR · BHUBANESWAR

Keep the typography minimal and elegant. Do not overload the composition with text.

---

## 3. ANIMATION SYSTEM — MOST IMPORTANT

The defining feature of this website is the feeling of wind.

The visitor should almost be able to FEEL the wind just by looking at the screen.

Do not make the wind explicitly visible using arrows, lines or visual effects. Communicate it through environmental movement.

Use GSAP as the primary animation engine.

Install and configure:
- gsap
- @gsap/react

Use Canvas for particle effects where appropriate.

### A. Wind animation

Create a shared wind controller that coordinates environmental movement.

The wind should have:
- A subtle continuous ambient breeze.
- Occasional stronger gusts approximately every 8–12 seconds.
- Smooth acceleration and deceleration.
- Organic, irregular movement.
- No obvious repetitive looping.

When a gust occurs, multiple environmental elements should react together.

### B. Samurai clothing

The samurai's body should remain stationary.

Animate only the loose clothing:
- Cloak gently flowing sideways.
- Loose fabric edges moving independently.
- Fabric reacting more strongly during wind gusts.
- Smooth, organic motion.

Do not rotate or move the entire samurai character.

If necessary, create separate transparent fabric layers or use SVG/displacement-based deformation.

### C. Foreground grass

- Grass should sway naturally.
- Different clusters should have slightly different movement.
- Wind should travel across the grass in waves.
- Stronger gusts should cause more noticeable bending.
- Use SVG transforms or carefully structured GSAP animations.

### D. Moving clouds

- Clouds should drift slowly across the moon.
- Different cloud layers should move at different speeds.
- Occasionally partially obscure the moon.
- Create subtle changes in atmospheric lighting.

### E. Falling maple leaves

Use a Canvas-based particle system or GSAP-managed elements.

Requirements:
- Multiple individual maple leaf assets.
- Different sizes and rotations.
- Leaves should move diagonally.
- Natural tumbling motion.
- Different depths and speeds.
- Leaves should accelerate during wind gusts.
- Continuous generation without visible resets.
- Avoid excessive particle density.

Use actual maple leaf image assets, not emoji.

### F. Torches and lanterns

- Natural flame flickering.
- Subtle glow intensity fluctuations.
- Warm amber lighting.
- Slight flame leaning during stronger wind.
- Optional floating embers.

The environment should feel alive without distracting from the main subject.

IMPORTANT: Do not animate every object independently with unrelated random movements. Use a shared wind-intensity system.

---

## 4. INTRODUCTION ANIMATION

Create a short cinematic opening animation lasting approximately 5–7 seconds.

Suggested sequence:

1. Start with a dark screen.
2. Gradually reveal the moon and mountain silhouette.
3. Reveal the samurai.
4. Introduce the environmental wind.
5. Start the falling maple leaves.
6. Reveal the main headline using a subtle clip-path or opacity animation.
7. Reveal the PERCEPTION 2027 wordmark and Coming Soon label.

The intro must play only once per page load.

Do not create a separate ENTER screen.

Do not force visitors to wait for the animation. Include a way to skip or bypass the intro.

After the intro, all continuous environmental animations should remain active.

---

## 5. CUSTOM CURSOR

Create a subtle Japanese-inspired custom cursor.

Default:
- Small circular reticle.
- Thin antique-gold outline.
- Small central dot.

Interactive state:
- Expands slightly on hover.
- Changes to vermilion.
- Smooth trailing movement.

Requirements:
- Disable the custom cursor on touch devices.
- Preserve normal accessibility and keyboard interactions.
- Do not make the cursor unnecessarily distracting.

---

## 6. SOUND DESIGN

Sound must be optional.

Provide a visible sound toggle.

Possible ambient sounds:
- Gentle wind.
- Rustling leaves.
- Distant atmospheric ambience.
- Subtle fire crackling.

Requirements:
- Never autoplay sound without user interaction.
- Provide mute/unmute functionality.
- Do not make audio necessary for the experience.
- Keep audio volume low.

---

## 7. ASSET MANAGEMENT

Create an organized asset structure.

Suggested structure:

public/assets/
  background/
    mountains.webp
    moon.webp
    sky.webp

  samurai/
    body.webp
    cloak.webp
    cloth-details.webp
    katana.webp

  environment/
    grass-left.svg
    grass-right.svg
    clouds-01.webp
    clouds-02.webp
    fog.webp

  particles/
    leaf-01.png
    leaf-02.png
    leaf-03.png
    ember.png

  lighting/
    lantern.webp
    flame.webp
    glow.webp

  audio/
    wind.mp3
    fire.mp3
    ambience.mp3

IMPORTANT ASSET INSTRUCTIONS:

Do not simply use one flattened poster as the website background and pretend it is an animated environment.

The website should use independently positioned layers wherever possible.

If suitable assets are not present:
1. Identify which assets are missing.
2. Create an asset-generation brief for each missing asset.
3. Use available image-generation capabilities if available.
4. Otherwise, use clearly documented temporary placeholders.
5. Never invent local file paths for assets that do not exist.

Maintain consistent lighting, camera perspective, artistic style and colour grading across all assets.

---

## 8. TECHNICAL STACK

Preferred stack:
- React
- Vite
- TypeScript
- Tailwind CSS
- GSAP
- @gsap/react
- Canvas API for particles

Use modular components.

Suggested structure:

src/
  components/
    Hero.tsx
    Samurai.tsx
    FallingLeaves.tsx
    Torch.tsx
    SoundToggle.tsx
    CustomCursor.tsx

  animations/
    windController.ts
    heroAnimation.ts
    leafAnimation.ts
    torchAnimation.ts

  hooks/
    useWind.ts

  assets/

  App.tsx
  index.css

Keep animation logic separate from UI components.

Use proper GSAP cleanup with useGSAP and React lifecycle management.

Avoid memory leaks, duplicated timelines and unnecessary React state updates during animations.

---

## 9. RESPONSIVENESS AND PERFORMANCE

Desktop:
- Full cinematic layered composition.
- All major environmental effects enabled.

Tablet:
- Preserve the composition.
- Reduce particle density.

Mobile:
- Use a carefully adapted composition.
- Keep the samurai visible.
- Reduce expensive animations.
- Disable custom cursor.
- Avoid horizontal overflow.

Performance requirements:
- Optimize images using WebP/AVIF.
- Lazy-load noncritical assets.
- Avoid unnecessary DOM elements.
- Use transforms and opacity for animations where possible.
- Use requestAnimationFrame appropriately for Canvas.
- Respect prefers-reduced-motion.
- Ensure the website works on modern Chrome, Firefox, Safari and mobile browsers.

Target smooth 60 FPS on reasonably capable devices.

---

## 10. DESIGN QUALITY REQUIREMENTS

The final result must NOT look like:
- A generic college website.
- A conventional Coming Soon template.
- A gaming dashboard.
- A Demon Slayer fan page.
- A page overloaded with red gradients.
- A website with excessive motion and distracting particles.

It SHOULD look like:
- A premium cinematic title sequence.
- An atmospheric Japanese samurai landscape.
- A carefully composed movie poster.
- A living environment with subtle, synchronized motion.

Maintain strong visual hierarchy and negative space.

The samurai, moon and typography should remain the focal points.

---

## FINAL OBJECTIVE

Build a breathtaking, cinematic, single-screen Coming Soon experience for PERCEPTION 2027.

The central feeling should be:

A lone samurai stands before a vast mountain range. His clothing flows gently in the wind. Grass bends in waves. Clouds drift across the moon. Crimson maple leaves tumble through the air. Distant lanterns flicker in the darkness.

The world is quiet, but it is alive.

**PERCEPTION 2027. THE FUTURE AWAITS.**