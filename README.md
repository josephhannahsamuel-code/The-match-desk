# The Match Desk ❤️
A static campus matchmaking app (HTML + CSS + vanilla JS). No build step, no backend, no paid services.

## Structure
- `index.html` – app shell
- `css/styles.css` – design system
- `js/data.js` – config (admin passcode) + sample students and matches
- `js/app.js` – routing, registration, admin dashboard, matching
- `vercel.json` – Vercel config

## Run
Open `index.html`, or `npx serve .`

## Deploy
Vercel: import the folder (framework "Other", no build command, output directory `.`), or run `npx vercel`. Netlify / GitHub Pages also work.

## Admin
Go to **Admin**. Demo passcode: `matchdesk` (change it in `js/data.js`).
Use "Reset demo data" in the dashboard to restore the samples.

## Important: this is a frontend demo
Data is saved in each browser's `localStorage`, so registrations from other visitors will NOT reach you, and the passcode is visible in the page source. Before real use, add a backend (e.g. Supabase, Firebase, or Vercel Postgres) with real authentication. `load()`/`save()` in `js/app.js` are the only functions to swap.
