# PERCEPTION 2027: Coming Soon

    npm install
    npm run dev      # local preview
    npm run build    # production files in dist/

## Where things are
- `src/animations/windController.ts`: the shared wind (gust timing and strength)
- `src/animations/clothWarp.ts`: how the cloak, grass and branch bend
- `src/components/Hero.tsx`: layer order; `src/index.css`: positions and type
- `public/assets/`: image layers

## Still to do
Intro sequence, custom cursor, sound toggle, performance and cross-browser checks.
The festival wordmark is plain text in `Hero.tsx`; replace it when the logo is final.
