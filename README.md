# KEMEN COFFEE

**Brewed with Passion. Served with Purpose.**

**Live site:** <https://kemengeek.github.io/Kemen-Coffee/>

A premium, responsive coffee house website for KEMEN COFFEE, with an editorial visual identity and a real-time 3D coffee house experience.

The site includes working email/password authentication powered by Supabase Auth. User accounts are managed by Supabase; the public website itself remains hosted on GitHub Pages. Menu items, prices, reviews, and contact details are still sample content, and the contact form remains a front-end demo.

## Features

- Sticky navigation with section links, active indicators, and smooth anchor scrolling
- Login and sign-up pages styled to match the espresso-and-cream visual identity
- Supabase email/password registration, login, email confirmation, session persistence, token refresh, and sign out
- Desktop and mobile access to account actions
- Full-screen mobile navigation with focus handling and scroll lock
- Hero with editorial typography and a scroll indicator
- A real-time 3D coffee house rendered with WebGL
- Original scenes for each section, plus cinematic lighting and camera movement
- Six-item signature menu with category filters that run on local data
- Editorial Experience section and masonry-inspired gallery with lightbox
- Testimonials clearly labelled as demo content
- UI-only contact form with validation and a demo notification; nothing is sent or stored
- Back-to-top button and placeholder social links

## Authentication setup

The frontend is connected to the Supabase project configured in `src/lib/supabase.ts`. It uses the project's **publishable key**, which is designed to be included in browser applications. Never put a Supabase `service_role` key or secret key in this repository.

Before accepting registrations on the live site:

1. Open the Supabase project dashboard and go to **Authentication → URL Configuration**.
2. Set the **Site URL** to the deployed GitHub Pages URL for this repository.
3. Add the deployed site URL and local development URL to **Redirect URLs**. For this repository, the expected GitHub Pages URL is `https://msreaamparo-wq.github.io/coffee/**`; local Vite development uses `http://localhost:5173/**`. If the repository is deployed under a custom domain, add that exact domain too.
4. Under **Authentication → Sign In / Providers → Email**, make sure email/password sign-in is enabled. Keep email confirmation enabled if you want users to verify their addresses before logging in.
5. Check the email confirmation template and make sure its confirmation link redirects to the URL supplied by the application.

Supabase stores registered users in its managed Auth system; no public application table or service-role key is required for this sign-in flow.

## Tech Stack

| Tool | Purpose |
| --- | --- |
| React and TypeScript | Components and type safety |
| Vite | Development server and production build |
| Tailwind CSS | Styling and design tokens |
| Motion for React | Interface animation |
| Three.js, React Three Fiber, and Drei | Real-time 3D rendering |
| Supabase Auth REST API | Email/password authentication and sessions |
| Postprocessing | Cinematic camera effects |
| GSAP | Camera journeys and timed sequences |
| Lucide React | Interface icons |
| Google Fonts | Fraunces and Manrope typefaces |

## Getting Started

You need [Node.js](https://nodejs.org/) 20.19 or newer, or 22.12 or newer.

```bash
npm install
npm run dev
```

Vite prints the local address when it starts, usually <http://localhost:5173>.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

## Project Structure

```text
public/             Favicon and the compressed 3D world model
src/
  assets/images/    Optimized local WebP photography
  assets/scenes/    Background video loops and their posters
  components/       Reusable UI components, including AuthPage
  context/          Supabase authentication context
  data/             Hardcoded site content
  hooks/            Reusable React hooks
  lib/              Supabase Auth client and shared helpers
  sections/         Page sections
  styles/           Tailwind theme and global styles
  world/            The WebGL coffee house: camera path, scenes, shaders, and effects
  App.tsx           Page composition
  main.tsx          Application entry point
  types.ts          Shared TypeScript types

tools/              Script that generates the 3D world in Blender
```

To change copy, prices, or images, edit the files in `src/data/`. Brand colors, fonts, and shadows are defined in `src/styles/index.css`.

## Photography

Photos are stored locally in several sizes. They are stock images used as sample content and do not show a real KEMEN COFFEE location.

Unsplash images are used under the [Unsplash License](https://unsplash.com/license).

## Background Video

Each navigation link has its own background scene, defined in `src/data/scenes.ts`. Clicking a link changes the scene, and scrolling never does.

## Before Going Live

Replace the sample menu, prices, testimonials, and contact details, add the real social media links, and swap in your own photography and video. Complete the Supabase URL configuration above before inviting customers to create accounts.
