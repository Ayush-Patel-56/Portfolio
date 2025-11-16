# Ayush Patel — Portfolio

Modern, responsive portfolio showcasing projects and skills with motion-driven UI, built with vanilla HTML/CSS/JS.

## Features
- Animated hero with particles and staggered text
- Responsive projects grid (3 → 2 → 1 columns)
- Project modal with accessible focus trapping
- 3D tilt hover, badges, scroll reveal
- Dark/light theme toggle (persisted)
- Lazy-loaded images + prefetch of project media
- Accessible semantics, keyboard focus styles
- Contact form with simulated send + toast
- SEO meta + Open Graph

## Structure
- `index.html` — Home (Hero, Projects, Skills)
- `about.html` — Bio, skills, timeline, résumé link
- `contact.html` — Contact form + alternative methods
- `projects/projects.json` — Data for cards + modal
- `styles/main.css` — Global design system + UI
- `scripts/main.js` — Interactivity & animations
- `assets/` — Place images, thumbnails, resume.pdf

## Getting Started (Local)
1. Use any static server (recommended for fetch of JSON):
   - Node: `npx serve .` or `npx http-server .`
   - Python: `python -m http.server 8080`
   - VS Code Live Server extension also works.
2. Open `http://localhost:8080` (or the port your server shows).

## Content To Add
- Put your images in `assets/thumbs/` and update `projects/projects.json`
- Replace `assets/resume.pdf`
- Update email in `contact.html`

## Deploy
### GitHub Pages
- Create repo and push files.
- In repo settings → Pages → Deploy from `main` branch `/` root.
- Site will be available at `https://<username>.github.io/<repo>/`.

### Netlify (one-click)
- Drag-and-drop the folder to Netlify dashboard, or link repo.
- Set build command: none. Publish directory: root.

### Vercel
- Import project → Framework preset: Other. No build step.

## Enhancements (Optional)
- Replace simulated contact with Formspree: set form `action="https://formspree.io/f/<id>"` and method POST.
- Add Lottie animations in hero.
- Add per-project pages in `projects/`.

## License
MIT
