# Techno India University Official Website

Official website for **Techno India University (TIU)**, Salt Lake, Kolkata, West Bengal, India.

Built with **HTML5, Tailwind CSS, and Vanilla JavaScript (ES6+)**.

---

## 🌟 Key Features

- **Responsive & Mobile-First:** Fluid layout from mobile phones (360px) to ultra-wide desktop monitors.
- **Dynamic Interactive Course Finder (`assets/js/course-finder.js`):** Search and filter 100+ accredited university programs by Degree Level (UG, PG, Ph.D.) and academic subject.
- **Live Notice Board Filter (`assets/js/notice-filter.js`):** Instant category filter (Admissions, Examinations, Academic, General) and keyword search.
- **Lead Generation & Validation (`assets/js/form-validation.js`):** Real-time client-side validation for admission inquiries and contact messages.
- **Engaging Campus & Corporate Highlights:** Recruiters marquee, placement counters, campus infrastructure galleries, and annual festival showcases (*Anakhronos*).
- **Zero-Dependency Quick Preview:** Works instantly out of the box when opened in any web browser.

---

## 📂 Project Structure

```text
├── agent.md                        # Agent operating manual & project blueprint
├── README.md                       # Project overview & running instructions
├── index.html                      # Homepage (Hero, Stats, Schools, Course Finder, Recruiters)
├── about.html                      # About Us (Vision, Mission, Leadership, Approvals)
├── academics.html                  # Academics & Schools Listing
├── admissions.html                 # Admissions 2025-26 & Lead Inquiry Form
├── placements.html                 # Placements, Recruiters & CTC Statistics
├── research.html                   # Centers of Excellence & Ph.D. Admissions
├── campus-life.html                # Infrastructure, Student Clubs & Festivals
├── notices.html                    # Official Circulars & Examination Notices
├── contact.html                    # Campus Location, Directory & Contact Form
├── package.json                    # Tailwind CLI dev configuration
├── tailwind.config.js              # Custom university color tokens and theme
└── assets/
    ├── css/
    │   ├── input.css               # Base Tailwind and custom animations
    │   └── style.css               # Production stylesheet
    ├── js/
    │   ├── main.js                 # Mobile drawer, sticky header, counters
    │   ├── course-finder.js        # Dynamic course search & filter
    │   ├── notice-filter.js        # Notice board filtering & search
    │   ├── form-validation.js      # Form validation & confirmation dialogs
    │   └── slider.js               # Hero & testimonial sliders
    ├── data/
    │   ├── programs.json           # Academic course catalog
    │   ├── notices.json            # University circulars
    │   └── recruiters.json         # Corporate recruitment partners
    └── logos/
        └── tiu-logo.svg            # Official vector university emblem
```

---

## 🚀 How to Run Locally

### Option 1: Direct File Preview
Simply double-click `index.html` (or right-click $\rightarrow$ Open With $\rightarrow$ Google Chrome / Safari / Edge).

### Option 2: Local HTTP Server (Recommended)
To test dynamic JSON data fetching seamlessly:
```bash
# Using Python 3:
python3 -m http.server 8000
# Then open: http://localhost:8000
```
or
```bash
# Using npx:
npx serve .
```

---

## 🔄 GitHub Repository

- **Repository:** `https://github.com/Ujjwal-07-Singh/TechnoIndia-University-Website.git`
- To push your local commits to GitHub:
  ```bash
  git push -u origin main
  ```
