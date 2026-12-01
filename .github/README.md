# THE MUSEUM OF ALMOST

**A museum of everything that could have been.**

An interactive digital museum built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide React. Visitors enter an atmospheric archive of unmade decisions, generate three distinct alternate timelines locally without external API keys, collect artifacts into a persistent vault, make branching story choices, and explore a deterministic daily exhibition.

## Core Features

1. **Immersive Landing Page (Atrium)**: Dark museum aesthetic, ambient light glow, editorial serif typography, and direct entry into the archive or daily exhibit.
2. **Create an Alternate Reality**: Validated form for entering an unmade decision or event, context, category (*Love, Career, Travel, Education, Friendship, Other*), and emotional mood.
3. **Alternate Timeline Generator**: Local deterministic/contextual story engine generating three distinct alternate timelines with unique titles, locations, years, emotional tones, divergence probabilities, and visual identities.
4. **Explore an Alternate World**: Full detail view with hero photography, expanded narrative, alternate diary entry, message from someone in that reality, three collectible artifacts, and two-choice timeline branching.
5. **Artifact Collection**: Persistent vault tracking collected artifacts across *Common*, *Rare*, and *Legendary* tiers.
6. **Personal Museum**: Searchable, filterable archive of created realities with statistics (realities discovered, artifacts collected, decisions made), individual deletion, and confirmed archive reset.
7. **Daily Exhibition**: Calendar-seeded daily alternate reality consistent throughout the day.

## Deploying via GitHub & Vercel / GitHub Pages

- **GitHub Pages**: `.github/workflows/deploy.yml` is included. Push to `main`, then in GitHub go to **Settings → Pages → Source** and select **GitHub Actions**.
- **Vercel**: Push to GitHub, import the repository on Vercel (`vercel.json` is included for SPA rewrites), and deploy.
- **Netlify**: Push to GitHub or import (`netlify.toml` is included).

## Local Setup & Running

```bash
npm install
npm run dev

```

To build for production:

```bash
npm run build

```

