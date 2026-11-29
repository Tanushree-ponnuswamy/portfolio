# 🌟 Tanushree P — Luxury 3D Interactive Portfolio

[![Render Deployment](https://img.shields.io/badge/Render-Deploy%20Ready-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://render.com)
[![GSAP 3](https://img.shields.io/badge/Animation-GSAP%203D-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://greensock.com/gsap/)
[![HTML5 & Canvas](https://img.shields.io/badge/Canvas-60%20FPS%20Zero--Ghosting-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Node.js](https://img.shields.io/badge/Server-Node.js%20Zero--Dep-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

An award-winning, luxury developer portfolio featuring real-time **60 FPS zero-ghosting WebP cursor-tracking character animation**, **3D back-to-front zoom tunnel page transitions** powered by GSAP, an **ultra-glossy liquid glass capsule navbar**, and **bespoke architectural layouts** for every section.

---

## ✨ Features & Architecture

### 1. 🎭 60 FPS Cursor-Tracking Character Hero
- **Zero In-Browser Seeking Lag**: Pre-extracted 64 high-quality WebP circular trajectory frames (`00.webp`–`63.webp`) plus a neutral pose (`center.webp`) mapped with OpenCV.
- **Shortest-Path Angular Lerp**: `lerpAngle` with factor `0.26` tracks cursor angle (`atan2(dy, dx)`) in ~35ms with zero ghosting.
- **Eye Contact Deadzone**: Automatically engages `center.webp` when the cursor enters a 12% screen radius around the face for direct eye contact.
- **Seamless Warm Background**: Perfectly matched `#E2DED8` canvas and page background.
- **Magnetic Dual Cursor**: Custom precision dot with a smooth trailing aura ring.

### 2. 🌀 3D Back-to-Front Zoom Tunnel Transitions (GSAP)
- **Full-Screen 3D Presentation**: Traditional page scrollbars are replaced with an immersive 3D slide architecture.
- **Depth Transitions**:
  - *Scrolling Down (Forward)*: Current section scales up (`scale: 1.18`), blurs, and zooms past the viewer while the next section zooms in from deep 3D space (`scale: 0.82` &rarr; `1.0`).
  - *Scrolling Up (Reverse)*: Smooth reverse animation.
- **Smart Input Controls**: Compatible with mouse wheel, trackpad, touch swipe, keyboard arrow keys, and right-hand page indicator dots.
- **Content Scroll-Lock**: Respects internal scrolling within longer sections before advancing to the next page.

### 3. 💎 Ultra-Glossy Liquid Glass Capsule Navbar
- Specular gradient background with `backdrop-filter: blur(28px) saturate(190%)`.
- Dynamic active pill capsule tracking all 8 sections:
  `[HOME]` &bull; `[ABOUT]` &bull; `[EXPERIENCE]` &bull; `[PROJECTS]` &bull; `[SKILLS]` &bull; `[ACHIEVEMENTS]` &bull; `[CERTIFICATES]` &bull; `[CONTACT]`.

### 4. 📐 Bespoke Section Layouts (No Generic Cards)
- **About Me**: Personal manifesto quote, bold academic statistic ribbon (`8.57 CGPA`, `92% HSC`, `94.2% SSLC`), and vertical education timeline.
- **Experience**: Executive Spotlight Studio highlighting **L&T Construction PT&D — TenderIQ** AI document engine with RAG architecture.
- **Projects**: Magazine-style interactive catalog across 8 projects with category chips, descriptions, and directional indicators.
- **Skills**: 4-quadrant technical dock (*Languages*, *AI & ML*, *Backend & Databases*, *Hardware & Silicon*).
- **Achievements**: Distinction ledger featuring state and national recognitions (**Tamil Nadu Govt TANCAM**, **L&T Ideation Top 15**, **Madhya Pradesh Govt Simhastha**).
- **Certificates**: Verified credential vouchers (**Microsoft Azure**, **GUVI Generative AI**, **Deloitte Data Analytics & Tech Simulations**).
- **Contact**: Integrated luxury studio glass hub with direct email link, live green availability badge, LinkedIn & GitHub glass icon buttons, and direct message portal.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **HTML5 / CSS3** | Semantic structure, luxury glassmorphism, responsive flex & grid |
| **Vanilla JavaScript (ES6+)** | Zero-ghosting canvas rendering engine & event coordination |
| **GSAP 3.12** | 3D depth, scale, and tunnel scroll transitions |
| **WebP Frame Trajectory** | 64 pre-rendered circular frames for 60 FPS head rotation |
| **Google Fonts** | `Poppins` (sections 1–7), `Dancing Script` (hero name), `Inter` |
| **Font Awesome 6.5** | High-resolution SVG icons |
| **Node.js (`server.js`)** | Zero-dependency HTTP static server with caching and security headers |

---

## 📂 Project Structure

```bash
portfolio/
├── .gitignore               # Git ignore rules
├── package.json             # Node package manifest (npm start)
├── render.yaml              # Render Blueprint deployment config
├── server.js                # Zero-dependency local/cloud HTTP server
├── README.md                # Project documentation
└── portfolio/
    ├── index.html           # Main single-page application
    ├── script.js            # Canvas renderer & 3D scroll engine
    ├── resume.pdf           # Downloadable / viewable resume
    ├── character.mp4        # Source video for frame extraction
    └── frames/              # 64 trajectory WebP frames + center.webp
        ├── 00.webp ... 63.webp
        └── center.webp
```

---

## 💻 Local Development

### Option 1: Using Node.js (Recommended)
```bash
# Clone the repository
git clone https://github.com/Tanushree-ponnuswamy/portfolio.git
cd portfolio

# Run the server
npm start
# Server will start on http://localhost:10000
```

### Option 2: Using Python
```bash
python -m http.server 5500 --directory portfolio
# Open http://localhost:5500 in your browser
```

---

## 🚀 Deploying to Render

This project is pre-configured for **1-click deployment on Render**.

### Method 1: Web Service (Recommended)
1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** &rarr; **Web Service**.
3. Select your repository: `Tanushree-ponnuswamy/portfolio`.
4. Configure:
   - **Environment**: `Node`
   - **Build Command**: *(leave blank)*
   - **Start Command**: `npm start`
5. Click **Deploy Web Service**.

### Method 2: Static Site (Free Global CDN)
1. Click **New +** &rarr; **Static Site**.
2. Select your repository: `Tanushree-ponnuswamy/portfolio`.
3. Configure:
   - **Build Command**: *(leave blank)*
   - **Publish Directory**: `portfolio`
4. Click **Create Static Site**.

---

## 📬 Contact & Connect

- **Name:** Tanushree P
- **Institution:** Bannari Amman Institute of Technology
- **Degree:** B.Tech Computer Science and Engineering (2024 – 2028)
- **Email:** [tanushreeponnuswamy2007@gmail.com](mailto:tanushreeponnuswamy2007@gmail.com)
- **LinkedIn:** [linkedin.com/in/tanushree-ponnuswamy](https://www.linkedin.com/in/tanushree-ponnuswamy)
- **GitHub:** [github.com/tanushree](https://github.com/tanushree)

---

&copy; 2026 Tanushree P. All rights reserved. Designed &amp; Engineered with Precision.
