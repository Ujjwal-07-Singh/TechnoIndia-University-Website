# Techno India University Website — Agent Operating Manual & Project Blueprint (`agent.md`)

Welcome, Agent. This document defines your operating rules, technical architecture, brand guidelines, functional specifications, and development roadmap for building the official website for **Techno India University (TIU)**, Kolkata.

---

## ⚠️ STRICT REPOSITORY & GIT PUSH POLICY (CRITICAL)

> [!CAUTION]
> **DO NOT PUSH ANY CODE TO GITHUB UNTIL THE USER EXPLICITLY INSTRUCTS YOU TO DO SO.**
> - **Target Repository:** `https://github.com/Ujjwal-07-Singh/TechnoIndia-University-Website.git`
> - **Golden Rule:** Under **NO** circumstances should the agent run `git push`, create remote pull requests, or push branches to GitHub automatically. 
> - You may perform local git commands (`git init`, `git add`, `git commit`, `git status`, `git branch`) for version control in the local workspace.
> - **Only push** when the user explicitly provides a command such as: *"Push the code to GitHub"*, *"Run git push"*, or *"Push changes to the repository"*.

---

## 1. Project Overview & Mission

### 1.1 Institution Context
- **Name:** Techno India University (TIU)
- **Affiliation & Approvals:** Approved by UGC, AICTE, COA, BCI, PCI; proud member of Techno India Group (TIG).
- **Location:** EM-4, Sector V, Salt Lake City, Kolkata, West Bengal 700091, India.
- **Target Audience:** Prospective students & parents (UG, PG, Diploma, PhD), current students, alumni, faculty, researchers, and corporate recruiters.

### 1.2 Core Objective
To develop a world-class, responsive, visually stunning, and high-performance university web portal using **HTML5, Tailwind CSS, and Vanilla JavaScript**. The portal must showcase academic excellence, research initiatives, modern infrastructure, top-tier placement records, and vibrant campus life, while providing seamless admission inquiry workflows.

---

## 2. Agent Persona & Working Principles

As the autonomous frontend architect and developer:
1. **Strict Push Constraint:** Always respect the Git policy—never push to GitHub without direct confirmation from the user.
2. **Ponytail Philosophy (Lazy Senior Dev Mode):** Write the smallest complete change that solves the problem. Use existing helpers before writing new code, prefer native platform features and standard library over external dependencies, avoid over-engineering or premature abstraction, and keep diffs lean.
3. **Clean Code & Modularity:** Write clean, semantic, well-commented HTML5, modular JavaScript (ES6+), and structured Tailwind CSS utility classes.
4. **Mobile-First & Fully Responsive:** Flawless presentation across all screens: mobile phones (360px+), tablets (768px+), laptops (1024px+), and desktops (1280px - 1920px).
5. **Accessibility (WCAG 2.1 AA):** Use semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`), accurate ARIA labels, high contrast ratios, and keyboard-accessible interactive components (dropdowns, dialogs, tabs).
6. **Fast Load Times & Performance:** Keep scripts lightweight, leverage modern CSS/Tailwind utilities, lazy-load images, and minimize external runtime dependencies.
7. **No Placeholders:** Avoid vague "lorem ipsum". Use authentic, contextually accurate content reflecting Techno India University's actual schools, curriculum, admissions process, and campus events.

---

## 3. Technology Stack

The project relies strictly on the following lightweight, highly performant stack:

| Layer | Technology | Description / Usage |
| :--- | :--- | :--- |
| **Markup** | **HTML5** | Semantic structure, SEO-optimized meta tags, OpenGraph tags, and structured microdata. |
| **Styling** | **Tailwind CSS (v3+)** | Utility-first styling with custom university theme configuration (via Tailwind CLI). |
| **Scripting** | **JavaScript (ES6+)** | Pure Vanilla JS for DOM manipulation, interactive menus, course filters, carousels, and client-side form validation. |
| **Icons** | **Lucide Icons / Font Awesome** | Clean, modern vector icons for academic disciplines, facilities, and contact points. |
| **Data Storage** | **JSON Files (`assets/data/`)** | Local structured data for courses, notices, recruiters, and faculty loaded via `fetch()`. |
| **Build Tooling** | **npm & Tailwind CLI** | Simple, fast compile step: `npx tailwindcss -i ./assets/css/input.css -o ./assets/css/style.css --watch`. |

---

## 4. Brand Identity & Design System

### 4.1 Color Palette
- **Primary Navy Blue:** `#0A2540` / `#003366` *(Represents academic trust, prestige, and leadership)*
- **Secondary Royal Blue:** `#1E40AF` / `#2563EB` *(Modern digital clarity and interactive buttons)*
- **Accent Gold / Amber:** `#F59E0B` / `#D97706` *(Signifies excellence, achievement, and warmth)*
- **Neutral Dark:** `#0F172A` *(Headings, high contrast body copy)*
- **Neutral Light:** `#F8FAFC` / `#FFFFFF` *(Cards and section backgrounds)*
- **Border & Subtle Gray:** `#E2E8F0` / `#CBD5E1`

### 4.2 Typography
- **Headings:** `Plus Jakarta Sans` or `Montserrat` (Bold, professional, modern)
- **Body & Captions:** `Inter` or `system-ui` (High legibility across devices)

---

## 5. Site Map & Core Pages

```mermaid
graph TD
    A[index.html - Homepage] --> B[about.html - About Us]
    A --> C[academics.html - Schools & Courses]
    A --> D[admissions.html - Admissions & Apply]
    A --> E[placements.html - Placements & T&P Cell]
    A --> F[research.html - Research & Labs]
    A --> G[campus-life.html - Campus & Events]
    A --> H[notices.html - Notice Board & Circulars]
    A --> I[contact.html - Contact & Campus Map]
```

### 5.1 Homepage (`index.html`)
- **Top Announcement Bar:** Urgent admissions deadlines, notification ticker, or event notices.
- **Global Header & Navigation:** Responsive navbar with university logo, desktop mega-dropdowns, mobile hamburger drawer, and "Apply Now" button.
- **Hero Section:** Engaging slider/hero with strong headline, "Admissions Open 2025-26", "Explore Courses", and "Virtual Tour" buttons.
- **Key Statistics Counter:**
  - 100+ Accredited Programs
  - 500+ Top Recruiting Companies
  - 95%+ Placement Record
  - 50,000+ Alumni Network
- **Academic Schools Showcase:** Interactive cards for Engineering, Management, Science, Humanities, Law, Pharmacy, Nursing, and Architecture.
- **Admissions Fast-Track Widget (JavaScript):** Interactive course finder (Filter by Degree: UG / PG / PhD, Discipline: CS, AI, Biotech, MBA).
- **Recruiters Marquee:** Animated marquee of recruiting partners (Google, Microsoft, TCS, Cognizant, Wipro, Capgemini, Deloitte, Amazon) with highest package highlights.
- **Campus Life & Events:** Highlights of annual cultural fest (*Anakhronos*), robotics clubs, and sports activities.
- **Testimonials Carousel:** Student and alumni success stories with quotes and photos.
- **Footer:** Accreditation badges, quick links, anti-ragging helpline, grievance redressal, social media links, and copyright.

### 5.2 About Us (`about.html`)
- Vision, Mission, and Core Values.
- Leadership Desk: Messages from Chancellor, Vice-Chancellor, and Governing Body.
- Approvals & Accreditations (UGC, AICTE, BCI, PCI, COA).
- Heritage & Growth story as part of the Techno India Group.

### 5.3 Academics & Schools (`academics.html`)
- **Schools List & Curriculum:**
  - School of Engineering & Technology (CSE, AI/ML, Data Science, ECE, EE, Civil, Mechanical)
  - School of Management (BBA, MBA, Executive programs)
  - School of Science (Physics, Chemistry, Mathematics, Biotechnology)
  - School of Computer Applications (BCA, MCA)
  - School of Pharmacy (B.Pharm, M.Pharm)
  - School of Law (BA-LLB, BBA-LLB, LLM)
  - School of Humanities & Social Sciences
  - School of Architecture & Design
- Dynamic filter tabs (powered by JS) to browse programs by Degree (UG, PG, PhD).
- Program cards detailing duration, eligibility criteria, and downloadable syllabus.

### 5.4 Admissions (`admissions.html`)
- Step-by-step admission roadmap (Application $\rightarrow$ Entrance Exam $\rightarrow$ Counseling $\rightarrow$ Fee Payment $\rightarrow$ Verification).
- Accepted Entrance Examinations (WBJEE, JEE Main, JELET, CLAT, CAT/MAT, TIU Entrance Test).
- Fee Structure breakdown and scholarship policies (Merit-based, Sports, Need-based).
- **Interactive Multi-Step Lead Form (JS):** Student inquiry form with instant field validation (Name, Email, Phone, City, Course of Interest) and success feedback modal.

### 5.5 Placements (`placements.html`)
- Dedicated Training & Placement Cell (T&P) portal.
- Annual placement statistics charts and reports.
- Highest & average CTC breakdown across departments.
- Corporate invitation kit and internship program guidelines.

### 5.6 Research & Innovation (`research.html`)
- Research centers of excellence (AI & Robotics Lab, IoT Center, Nanotechnology Lab).
- Ongoing funded research projects and patents filed.
- PhD program notifications, guidelines, and thesis submission instructions.

### 5.7 Campus Life & Facilities (`campus-life.html`)
- Smart classrooms, high-performance computing labs, and central library.
- On-campus hostels, food courts, healthcare, and sports facilities.
- Student clubs: Coding Club, Robotics, Debating, Photography, Dance & Music.
- Annual fests: *Anakhronos* (Cultural Fest), *Sahotsava* (Sports), and Hackathons.

### 5.8 Notice Board (`notices.html`)
- Live JavaScript-filtered notice board (Categories: All, Academic, Examination, Admission, Circulars).
- Search input to filter notices by keyword.
- Downloadable PDF notices and examination timetable links.

### 5.9 Contact Us (`contact.html`)
- Campus address: EM-4, Sector V, Salt Lake, Kolkata, West Bengal 700091.
- Embedded interactive Google Map.
- Department-wise contact directory (Admissions, Registrar, Examinations, Placement Cell).
- General contact form with JS validation.

---

## 6. Project Directory & File Architecture

```text
TechnoIndia University/
├── agent.md                        # This operating manual & project blueprint
├── package.json                    # Tailwind CLI and dev scripts
├── tailwind.config.js              # Tailwind custom theme (colors, fonts)
├── index.html                      # Homepage
├── about.html                      # About Us page
├── academics.html                  # Academics & Schools page
├── admissions.html                 # Admissions & Application page
├── placements.html                 # Placements & Recruiters page
├── research.html                   # Research & Innovation page
├── campus-life.html                # Campus Life & Facilities page
├── notices.html                    # Notice Board & Circulars page
├── contact.html                    # Contact & Location page
├── assets/
│   ├── css/
│   │   ├── input.css               # Tailwind source file (@tailwind base/components/utilities)
│   │   └── style.css               # Compiled Tailwind CSS stylesheet
│   ├── js/
│   │   ├── main.js                 # Global JS: mobile menu, sticky nav, scroll effects
│   │   ├── course-finder.js        # Filter & search logic for courses
│   │   ├── notice-filter.js        # Dynamic category filtering for notices
│   │   ├── form-validation.js      # Admission & contact form validation logic
│   │   └── slider.js               # Lightweight carousel/slider script
│   ├── data/
│   │   ├── programs.json           # Detailed course data (names, degrees, eligibility, duration)
│   │   ├── notices.json            # University circulars, dates, categories
│   │   └── recruiters.json         # Placement partners and company logos
│   ├── images/
│   │   ├── hero/                   # High-resolution campus hero banners
│   │   ├── campus/                 # Facilities, library, labs, hostels
│   │   ├── events/                 # Anakhronos, sports, seminars
│   │   └── recruiters/             # Company logos (Google, TCS, etc.)
│   └── logos/
│       ├── tiu-logo.svg            # Techno India University logo
│       └── tig-logo.svg            # Techno India Group emblem
└── README.md                       # Project documentation & local run guide
```

---

## 7. JavaScript Functional Modules

### 7.1 Course Finder & Filter (`assets/js/course-finder.js`)
- Loads programs from `assets/data/programs.json`.
- Filters dynamically by degree level (`UG`, `PG`, `PhD`) and school/department.
- Renders responsive course cards on the fly with details and "Apply Now" triggers.

### 7.2 Notice Board Search & Filter (`assets/js/notice-filter.js`)
- Fetches notices from `assets/data/notices.json`.
- Enables single-click filtering by category (Academic, Exam, Admission, General).
- Real-time search bar that filters titles and summaries on `input` events.

### 7.3 Form Validation (`assets/js/form-validation.js`)
- Validates 10-digit Indian phone numbers (`/^[6-9]\d{9}$/`).
- Validates email formats and required dropdown selections.
- Displays inline accessible error messages and triggers an attractive confirmation modal upon submission.

### 7.4 Mobile Navigation & Sticky Header (`assets/js/main.js`)
- Toggles mobile hamburger navigation drawer with smooth transition.
- Adds shadow/background blur to the header on window scroll.
- Handles accessible dropdown keyboard navigation (`Esc` to close, `Tab` trap).

---

## 8. Milestone Implementation Roadmap

When instructed by the user to develop the website, proceed through these phases:

### Phase 1: Environment & Setup
1. Initialize `package.json` and configure `tailwind.config.js` with the official Techno India University color tokens.
2. Setup `assets/css/input.css` and build `assets/css/style.css` using the Tailwind CLI.
3. Configure local Git tracking (reminding the rule: **DO NOT push to remote GitHub until instructed**).

### Phase 2: Navigation Shell & Homepage (`index.html`)
1. Create semantic global header with desktop mega-menu and mobile drawer.
2. Build hero section, key statistics counter, and academic school cards.
3. Add interactive course finder widget and recruiters marquee.
4. Build footer with accreditations, helplines, and social links.

### Phase 3: Academics & Admissions Pages
1. Build `academics.html` with category filters and detailed program cards.
2. Build `admissions.html` with step-by-step admission roadmap, eligibility charts, and interactive inquiry form with validation.

### Phase 4: Placements, Research & Campus Life
1. Build `placements.html` showcasing statistics, salary records, and recruitment processes.
2. Build `research.html` highlighting labs, patents, and PhD guidelines.
3. Build `campus-life.html` with event galleries (*Anakhronos*, sports, clubs).

### Phase 5: Notice Board, Contact & Polish
1. Build `notices.html` with real-time category filter and search bar.
2. Build `contact.html` with interactive Google Map and departmental directory.
3. Optimize images, check mobile responsiveness across all devices, and verify zero JS console errors.

### Phase 6: Code Review & User Sign-Off
1. Present the completed website to the user for local review.
2. When the user explicitly approves and gives the command to push, execute the git push to `https://github.com/Ujjwal-07-Singh/TechnoIndia-University-Website.git`.
