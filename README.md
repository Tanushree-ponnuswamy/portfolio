# Tanushree P — Noir 3D Interactive Portfolio

[![Live Demo](https://img.shields.io/badge/Live%20Demo-portfolio--6kkr.onrender.com-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://portfolio-6kkr.onrender.com)
[![GSAP 3](https://img.shields.io/badge/Animation-GSAP%203D-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://greensock.com/gsap/)
[![HTML5 & Canvas](https://img.shields.io/badge/Canvas-60%20FPS%20Zero--Ghosting-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Node.js](https://img.shields.io/badge/Server-Node.js%20%2B%20SMTP-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **Live Deployment:** [https://portfolio-6kkr.onrender.com](https://portfolio-6kkr.onrender.com)

A Noir (`#000000`) interactive developer portfolio featuring a **60 FPS cursor-tracking portrait hero** with `RefineFrame` progressive mosaic reveal, **GSAP 3D zoom tunnel transitions**, an **ultra-transparent glassy sink-and-open navbar**, a **full-body walking mascot companion**, a **3D Skill Orbit**, a **3D Parallax Certificate Carousel**, and **SMTP contact form delivery**.

---

## Quick Start

### 1. Run with Node.js (Includes SMTP Contact API)
```bash
git clone https://github.com/Tanushree-ponnuswamy/portfolio.git
cd portfolio
npm start
```
> Local URL: [http://localhost:10000](http://localhost:10000)

To enable live SMTP email delivery from the Contact form, configure `portfolio/.env` with your Gmail App Password:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=tanushreeponnuswamy2007@gmail.com
SMTP_PASS=your_16_char_app_password
```

### 2. Static Preview (Python)
```bash
python -m http.server 5500 --directory portfolio
```
> Local URL: [http://localhost:5500](http://localhost:5500)

---

## Sections & Interactive Features

### 1. Intro (`Page 0`) — 60 FPS Portrait & Progressive Reveal
- **RefineFrame Mosaic Reveal**: Locks scrolling, navbar, and hero text (`is-intro-locked`) until `frames/center.webp` finishes resolving into the interactive portrait.
- **Natural-Color Cursor Tracking**: Pre-extracted 64 WebP frames (`00.webp`–`63.webp`) + `center.webp` blended into `#000000` with a radial vignette mask.
- **Typography & Lighting**: `Dancing Script` + `Inter` intro typography with a global cursor-tracked `#ambientLight` spotlight.

### 2. Ultra-Transparent Glassy Navbar
- Sinks into a compact centered pill at rest, expands smoothly on hover (`--nav-w` measured widths), and blurs on pointer click so it collapses when the cursor moves away.
- Tracks all 6 sections: **Intro** • **Story** • **Work** • **Stack** • **Badges** • **Contact**.

### 3. Story (`Page 1`) — Magical Letter Reveal & Walking Mascot
- **Magical Letter-by-Letter Bio**: Each character materializes from blur and glow on every visit (`portfolio:pagechange`).
- **Mascot Companion**: Appears on `Story` walking from left to right (`mascot-walk.gif`), stands on the bottom-right with section-specific full-body expressions (`think`, `point`, `cool`, `cheer`, `heart`), and displays a compact thought cloud.

### 4. Work (`Page 2`) — Asymmetric Noir `ScrollStack`
- **1 Scroll = 1 Project**: Smooth GSAP step-scrolling forward (`01 → 02 → 03 → 04 → Stack`) and backward (`04 → 03 → 02 → 01 → Story`).
- Showcases **TenderIQ (L&T Construction PT&DIC Internship)**, **AI-Powered Smart Grid Analytics Dashboard**, **Project Rakshak**, and **AARVA**, each with a concise 2-point summary, bottom tech tags, and GitHub links.

### 5. Stack (`Page 3`) — 3D Skill Orbit
- Pure `#000000` stage featuring `assets/skill-orbit.mp4` (`mix-blend-mode: lighten`) autoplaying on entry.

### 6. Badges (`Page 4`) — 3D Parallax Certificate Carousel
- Pure `#000000` 3D perspective carousel displaying **GUVI Generative AI**, **Deloitte Data Analytics Job Simulation**, and **Deloitte Technology Job Simulation**.
- Supports 1-scroll-per-certificate stepping, pointer parallax depth, hover enlargement (`scale(1.18)`), and full-credential viewing.

### 7. Contact (`Page 5`) — Frosted Glass Hub & SMTP
- Copy Email with `Copied!` toast, Mail App link, LinkedIn & GitHub buttons, and `POST /api/contact` SMTP delivery via `nodemailer`.
- Scrolling past `Contact` wraps smoothly back to `Intro`.

---

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **HTML5 / CSS3** | Semantic landmarks, Noir glassmorphism, responsive grids, `prefers-reduced-motion` |
| **Vanilla JavaScript** | Canvas trajectory renderer, GSAP scroll engine, mascot controller, parallax carousel |
| **GSAP 3.12** | 3D zoom tunnel transitions, project stack stepping, mascot timelines |
| **Node.js + Nodemailer** | Static asset server + `POST /api/contact` SMTP endpoint (`server.js`) |
| **Google Fonts & Icons** | `Dancing Script`, `Inter`, `Cormorant Garamond`, `Plus Jakarta Sans`, `Syne`, Font Awesome 6.5 |

---

## Project Structure

```text
portfolio/
├── .agents/skills/          # Workspace portfolio engineering, motion, UI & a11y skills
├── package.json             # Root start script
├── README.md                # Documentation
└── portfolio/
    ├── index.html           # Single-page Noir portfolio
    ├── script.js            # Canvas, scroll engine, mascot & carousel logic
    ├── server.js            # HTTP static server + SMTP /api/contact endpoint
    ├── RefineFrame.css      # Hero progressive mosaic reveal styles
    ├── refine-frame.js      # Hero progressive mosaic reveal engine
    ├── ScrollStack.css      # Asymmetric Noir project card stack styles
    ├── scroll-stack.js      # Sticky card stack physics
    ├── resume.pdf           # Resume PDF
    ├── assets/
    │   ├── skill-orbit.mp4  # 3D Skill Orbit animation
    │   └── image/           # Favicon & full-body mascot sprites/GIF
    ├── certificates/        # Certificate JPG previews & PDFs
    └── frames/              # 64 WebP trajectory frames + center.webp
```

---

## Contact

- **Name:** Tanushree P
- **Email:** [tanushreeponnuswamy2007@gmail.com](mailto:tanushreeponnuswamy2007@gmail.com)
- **LinkedIn:** [linkedin.com/in/tanushree-ponnuswamy](https://www.linkedin.com/in/tanushree-ponnuswamy/)
- **GitHub:** [github.com/Tanushree-ponnuswamy](https://github.com/Tanushree-ponnuswamy)

---

&copy; 2026 Tanushree P. All rights reserved.
