<div align="center">

<img src="assets/banner/banner-poster.jpg" alt="Me.Lakshya — Lakshya Singh, Full Stack Web Developer" width="100%">

# Me.Lakshya

### A fast, responsive, single-page personal portfolio — built with pure HTML, CSS and JavaScript.

[![Live Website](https://img.shields.io/badge/Live_Website-me--lakshya.web.app-7C4DFF?style=for-the-badge&logo=firebase&logoColor=white)](https://me-lakshya.web.app)
[![Resume](https://img.shields.io/badge/View-Resume-E63969?style=for-the-badge&logo=readdotcv&logoColor=white)](https://me-lakshya.web.app/assets/resume/resume.html)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#-tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](#-tech-stack)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#-tech-stack)
[![Firebase Hosting](https://img.shields.io/badge/Firebase-Hosting-FFCA28?style=flat-square&logo=firebase&logoColor=black)](#-deployment)
[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-181717?style=flat-square&logo=github&logoColor=white)](#-deployment)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![No Dependencies](https://img.shields.io/badge/Dependencies-None-blueviolet?style=flat-square)](#-tech-stack)

[**Live Demo**](https://me-lakshya.web.app) · [**Resume**](https://me-lakshya.web.app/assets/resume/resume.html) · [**Report a Bug**](https://github.com/codinglaks/Me.Lakshya/issues) · [**Contact**](#-contact)

</div>

---

## 📑 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Sections](#-sections)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment)
- [Performance Notes](#-performance-notes)
- [Customization](#-customization)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 👤 About

**Me.Lakshya** is the personal portfolio and career profile of **Lakshya Singh** — a Web Developer and Creative Freelancer from Prayagraj, Uttar Pradesh, India, working across web development, photo editing and video editing.

The site is a living record of education, skills, work, hobbies and journey. It is written with **no frameworks and no build step**, so it stays small, loads quickly and can be hosted anywhere that serves static files.

---

## ✨ Features

| | Feature | Details |
|---|---|---|
| 🌗 | **Light & Dark theme** | Remembers the visitor's choice and follows the device setting on first visit, with no flash on load |
| 📱 | **Fully responsive** | Designed for phones, tablets and desktops |
| 🎬 | **Looping video banner** | `banner.mp4` plays like a GIF at a fraction of the size, with an instant still-frame poster |
| 🧾 | **Three resumes in one page** | Web Developer, Photo Editor and Video Editor resumes with a dropdown switcher and shareable deep links |
| 🎮 | **Play Zone** | Tic-Tac-Toe (vs. computer), Snake and Sudoku with a solver and hints — written from scratch |
| 📊 | **GitHub stats popup** | Live profile stats and contribution graph |
| 🛠️ | **Skills explorer** | Tool and software icons grouped by category (web, gaming, editing) |
| 📈 | **Scroll progress bar & active menu** | Smooth section navigation with a highlighted current section |
| ♿ | **Accessible by design** | Alt text on every image, keyboard-friendly menus, reduced-motion support |
| ⚡ | **Performance-tuned** | Lightweight effects on touch devices, lazy-loaded images, paused video when off-screen |

---

## 🧭 Sections

1. **About** — profile card with photo, role and introduction
2. **My Work & Social Profiles** — links to channels and profiles
3. **Academic Education** — school and college timeline
4. **Certifications & Courses**
5. **My Journey** — milestones in order
6. **Work Experience**
7. **Skills** — web, gaming and editing tool categories
8. **Hobbies & Interests**
9. **Play Zone** — built-in games
10. **Me.Lakshya Self Journey Portfolio** — about this project
11. **Let's Work Together** — email, WhatsApp and resume contact cards

### 🧾 Resume deep links

| Resume | Link |
|---|---|
| 💻 Web Developer | [`resume.html#web-developer`](https://me-lakshya.web.app/assets/resume/resume.html#web-developer) |
| 📷 Photo Editor | [`resume.html#photo-editor`](https://me-lakshya.web.app/assets/resume/resume.html#photo-editor) |
| 🎞️ Video Editor | [`resume.html#video-editor`](https://me-lakshya.web.app/assets/resume/resume.html#video-editor) |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 (semantic) |
| Styling | CSS3 — custom properties, Grid, Flexbox, `color-mix()` |
| Logic | Vanilla JavaScript (ES6+) |
| Fonts | Plus Jakarta Sans, Space Grotesk (Google Fonts) |
| Hosting | Firebase Hosting and GitHub Pages |
| CI/CD | GitHub Actions |

No npm packages, bundlers or frameworks are required to run or edit the site.

---

## 🗂️ Project Structure

```text
Me.Lakshya/
├── .github/workflows/
│   ├── firebase-deploy.yml     # Deploys to Firebase Hosting
│   └── static.yml              # Deploys to GitHub Pages
├── assets/
│   ├── banner/                 # banner.mp4 + banner-poster.jpg
│   ├── editing/                # Editing-tool icons
│   ├── games/                  # Gaming platform and game icons
│   ├── hobbies/                # Hobby icons
│   ├── logo/                   # Header icon and profile picture
│   └── resume/
│       ├── resume.html         # Three-in-one resume page
│       ├── resume_function.js
│       └── resume_style.css
├── index.html                  # Portfolio page
├── index_style.css             # Styles
├── index_function.js           # Behaviour, games and interactions
├── firebase.json               # Hosting config and cache headers
├── .firebaserc                 # Firebase project and target
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

No installation is needed. Clone the repository and serve the folder with any static server.

```bash
# 1. Clone
git clone https://github.com/codinglaks/Me.Lakshya.git
cd Me.Lakshya

# 2. Serve locally (pick one)
python -m http.server 8080
# or
npx serve .
```

Then open **http://localhost:8080** in your browser.

> 💡 Opening `index.html` directly also works, but a local server is recommended so the video and resume deep links behave like the live site.

---

## ☁️ Deployment

Pushing to the `main` branch deploys the site automatically through **GitHub Actions**.

**Manual Firebase deploy**

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting:production
```

The Firebase project is `melakshya-b17a1`, and the `production` target maps to the `me-lakshya` hosting site.

**Caching** (`firebase.json`): HTML, CSS and JS are revalidated on every visit so visitors always receive the latest version; images and video are cached for one day.

> When you edit `index_style.css`, `index_function.js` or the resume files, change the `?v=` number on their `<link>` / `<script>` tags so browsers fetch the new copy straight away.

---

## ⚡ Performance Notes

The site is tuned for phones and tablets:

- 🎞️ The banner is a short, compressed MP4 (about 234 KB) instead of a GIF, and it pauses when off-screen, when the tab is hidden, while the page is pinch-zoomed, and when Data Saver or reduced motion is on.
- 🪶 On touch devices, heavy effects (blend-mode grain, large blurs, backdrop blur, endless animations) are replaced by cheap static gradients with the same look.
- 🖼️ Below-the-fold images are lazy-loaded.
- 🔤 Google Fonts load without blocking the first paint.

---

## 🎨 Customization

| What | Where |
|---|---|
| Colours, spacing, shadows, themes | CSS variables at the top of `index_style.css` (and `resume_style.css`) |
| Profile text, sections, links | `index.html` |
| Resume content | `assets/resume/resume.html` |
| Banner | Replace `assets/banner/banner.mp4` and `banner-poster.jpg` (keep a 3:1 ratio, e.g. 960 × 320) |
| Theme storage | `localStorage` key `theme` (shared by portfolio and resume) |

---

## 🤝 Contributing

This is a personal portfolio, but suggestions and bug reports are welcome.

1. Open an [issue](https://github.com/codinglaks/Me.Lakshya/issues) describing the problem or idea.
2. For a fix, fork the repository, create a branch, and open a pull request with a short description and a screenshot for visual changes.

Please do not reuse the personal content (text, photos, resume) as your own; the code structure is free to learn from under the license below.

---

## 📄 License

Released under the **MIT License** — see the [LICENSE](LICENSE) file for details.

© 2026 Lakshya Singh

---

## 📬 Contact

<div align="center">

[![Website](https://img.shields.io/badge/Website-me--lakshya.web.app-7C4DFF?style=for-the-badge&logo=googlechrome&logoColor=white)](https://me-lakshya.web.app)
[![Email](https://img.shields.io/badge/Email-laksing2240@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:laksing2240@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-codinglaks-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/codinglaks)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.openinapp.co/6j47h)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Message-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/919369718652?text=Hi%20Lakshya%2C%20I%20found%20your%20portfolio%20and%20would%20like%20to%20connect.)

**Open to opportunities** — web development, photo editing and video editing projects.

⭐ If you like this project, consider giving it a star!

</div>