/**
 * Course Finder & Academic Filter Module
 * Techno India University
 */

const FALLBACK_PROGRAMS = [
  {
    "id": "btech-cse",
    "name": "B.Tech in Computer Science & Engineering",
    "school": "School of Engineering & Technology",
    "degreeLevel": "UG",
    "duration": "4 Years",
    "eligibility": "10+2 with PCM, min 60% aggregate. Valid WBJEE / JEE Main.",
    "annualFee": "₹1,50,000 / year",
    "specializations": ["Artificial Intelligence", "Data Science", "Cyber Security"],
    "highlights": ["Industry partner: Google & IBM", "Highest package ₹32 LPA"]
  },
  {
    "id": "btech-aiml",
    "name": "B.Tech in AI & Machine Learning",
    "school": "School of Engineering & Technology",
    "degreeLevel": "UG",
    "duration": "4 Years",
    "eligibility": "10+2 with PCM, min 60% aggregate. Valid WBJEE / JEE Main.",
    "annualFee": "₹1,55,000 / year",
    "specializations": ["Deep Learning", "Robotics", "Computer Vision"],
    "highlights": ["GPU Cluster Labs", "Global Hackathon winners"]
  },
  {
    "id": "bca",
    "name": "Bachelor of Computer Applications (BCA)",
    "school": "School of Computer Applications",
    "degreeLevel": "UG",
    "duration": "3 Years",
    "eligibility": "10+2 with Math/CS/IT with min 50%.",
    "annualFee": "₹1,10,000 / year",
    "specializations": ["Web Apps", "Cloud Tech", "UI/UX Design"],
    "highlights": ["100% placement support", "Hands-on projects"]
  },
  {
    "id": "bba",
    "name": "Bachelor of Business Administration (BBA)",
    "school": "School of Management",
    "degreeLevel": "UG",
    "duration": "3 Years",
    "eligibility": "10+2 in any stream with min 50%.",
    "annualFee": "₹1,20,000 / year",
    "specializations": ["Digital Marketing", "Fintech", "Business Analytics"],
    "highlights": ["Fortune 500 internships", "Harvard Business Case studies"]
  },
  {
    "id": "mba",
    "name": "Master of Business Administration (MBA)",
    "school": "School of Management",
    "degreeLevel": "PG",
    "duration": "2 Years",
    "eligibility": "Graduation with min 50% + CAT/MAT/TIU Test score.",
    "annualFee": "₹2,40,000 / year",
    "specializations": ["Finance", "Marketing", "Business Analytics", "Supply Chain"],
    "highlights": ["Average package ₹8.5 LPA", "Corporate leadership mentorship"]
  },
  {
    "id": "mtech-cse",
    "name": "M.Tech in Computer Science & Engineering",
    "school": "School of Engineering & Technology",
    "degreeLevel": "PG",
    "duration": "2 Years",
    "eligibility": "B.E. / B.Tech in CSE / IT or MCA with valid GATE or TIU score.",
    "annualFee": "₹1,10,000 / year",
    "specializations": ["Cloud Computing", "Quantum Information", "Big Data"],
    "highlights": ["Scopus publication requirement", "Stipends available"]
  },
  {
    "id": "mca",
    "name": "Master of Computer Applications (MCA)",
    "school": "School of Computer Applications",
    "degreeLevel": "PG",
    "duration": "2 Years",
    "eligibility": "BCA / B.Sc (CS/IT) or Math at 10+2/Grad with min 50%. Valid WB-JECA.",
    "annualFee": "₹1,30,000 / year",
    "specializations": ["Cloud Native Dev", "Data Engineering", "Cyber Defense"],
    "highlights": ["Top Recruiters: Cognizant, TCS, Capgemini"]
  },
  {
    "id": "bpharm",
    "name": "Bachelor of Pharmacy (B.Pharm)",
    "school": "School of Pharmacy",
    "degreeLevel": "UG",
    "duration": "4 Years",
    "eligibility": "10+2 with PCB/PCM with min 50%. PCI Approved.",
    "annualFee": "₹1,40,000 / year",
    "specializations": ["Pharmaceutics", "Pharmacology"],
    "highlights": ["PCI approved labs", "Hospital clinical research training"]
  },
  {
    "id": "ballb",
    "name": "B.A. LL.B. (Hons.) 5-Year Integrated",
    "school": "School of Law",
    "degreeLevel": "UG",
    "duration": "5 Years",
    "eligibility": "10+2 in any stream with min 45%. BCI Approved.",
    "annualFee": "₹1,25,000 / year",
    "specializations": ["Corporate Law", "Cyber Law", "Criminal Jurisprudence"],
    "highlights": ["Moot Court Hall", "High Court internships"]
  },
  {
    "id": "phd",
    "name": "Doctor of Philosophy (Ph.D.)",
    "school": "Doctoral Research Studies",
    "degreeLevel": "PhD",
    "duration": "3 - 5 Years",
    "eligibility": "Master's degree with min 55%. UGC-NET / GATE / TIU-RET.",
    "annualFee": "₹75,000 / year",
    "specializations": ["Computer Science", "Management", "Bio-Technology"],
    "highlights": ["Fellowships & stipends", "Sponsored R&D projects"]
  }
];

const HASH_TO_SCHOOL = {
  engineering: 'engineering',
  sof: 'sof',
  cs: 'computer-applications',
  management: 'management',
  pharmacy: 'pharmacy',
  law: 'law',
  nursing: 'allied-health',
  health: 'allied-health',
  science: 'sciences',
  architecture: 'architecture',
  humanities: 'sciences',
  commerce: 'commerce',
  design: 'design'
};

let allPrograms = [];

function getHashSchoolFilter() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return HASH_TO_SCHOOL[hash] || '';
}

async function loadPrograms() {
  try {
    const res = await fetch('assets/data/programs.json');
    if (!res.ok) throw new Error('Data fetch failed');
    allPrograms = await res.json();
  } catch (err) {
    allPrograms = FALLBACK_PROGRAMS;
  }
  setupFilters();
}

function renderPrograms(programs) {
  const container = document.getElementById('courses-grid');
  const countEl = document.getElementById('programs-count');
  if (!container) return;

  if (countEl) countEl.textContent = `${programs.length} Programs Found`;

  if (programs.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-12 text-center bg-white rounded-2xl shadow-sm border border-slate-200">
        <i class="fa-solid fa-graduation-cap text-5xl text-slate-300 mb-4"></i>
        <h4 class="text-xl font-bold text-slate-800">No Programs Found</h4>
        <p class="text-slate-500 mt-1">Try adjusting your search query or selecting a different level.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = programs.map(p => `
    <div class="tiu-card tiu-card-accent-red rounded-2xl p-6 flex flex-col justify-between group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            p.degreeLevel === 'UG' ? 'bg-red-50 text-[#ED2327] border border-red-200' :
            p.degreeLevel === 'PG' ? 'bg-blue-50 text-[#002147] border border-blue-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
          }">
            ${p.degreeLevel} Program
          </span>
          <span class="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <i class="fa-regular fa-clock text-[#ED2327]"></i> ${p.duration}
          </span>
        </div>
        <h3 class="text-xl font-bold text-slate-900 group-hover:text-[#ED2327] transition-colors line-clamp-2">
          ${p.name}
        </h3>
        <p class="text-xs text-slate-500 font-medium mt-1 mb-4 flex items-center gap-1.5">
          <i class="fa-solid fa-building-columns text-slate-400"></i> ${p.school}
        </p>

        <div class="space-y-2 text-sm text-slate-600 mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <p><span class="font-semibold text-slate-700">Eligibility:</span> ${p.eligibility}</p>
          <p><span class="font-semibold text-slate-700">Est. Fee:</span> <span class="font-bold text-slate-900">${p.annualFee}</span></p>
        </div>

        ${p.specializations ? `
          <div class="mb-4">
            <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Key Specializations</p>
            <div class="flex flex-wrap gap-1.5">
              ${p.specializations.map(s => `<span class="px-2.5 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 font-medium">${s}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <div class="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 mt-4">
        <a href="admissions.html?program=${encodeURIComponent(p.name)}" class="btn-tiu-red w-full text-center px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-md">
          Apply Now <i class="fa-solid fa-arrow-right text-xs ml-1"></i>
        </a>
      </div>
    </div>
  `).join('');
}

function setupFilters() {
  const searchInput = document.getElementById('course-search');
  const levelButtons = document.querySelectorAll('.filter-level-btn');
  let currentLevel = 'all';
  let currentSchool = getHashSchoolFilter();

  function applyFilters() {
    const query = (searchInput?.value || '').toLowerCase().trim();
    const cleanQuery = query.replace(/[^a-z0-9]/g, '');
    const filtered = allPrograms.filter(prog => {
      const matchesLevel = (currentLevel === 'all') || (prog.degreeLevel === currentLevel);
      const matchesSchool = !currentSchool || (prog.schoolId === currentSchool);
      const cleanName = prog.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchesQuery = !cleanQuery ||
        cleanName.includes(cleanQuery) ||
        prog.school.toLowerCase().includes(query) ||
        (prog.specializations && prog.specializations.some(s => s.toLowerCase().replace(/[^a-z0-9]/g, '').includes(cleanQuery)));
      return matchesLevel && matchesSchool && matchesQuery;
    });
    renderPrograms(filtered);
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  window.addEventListener('hashchange', () => {
    currentSchool = getHashSchoolFilter();
    applyFilters();
    if (currentSchool) {
      document.getElementById('courses-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  levelButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      levelButtons.forEach(b => {
        b.classList.remove('bg-[#ED2327]', 'text-white', 'shadow');
        b.classList.add('bg-white', 'text-slate-700', 'border', 'border-slate-200');
      });
      btn.classList.add('bg-[#ED2327]', 'text-white', 'shadow');
      btn.classList.remove('bg-white', 'text-slate-700', 'border');

      currentLevel = btn.getAttribute('data-level');
      if (currentLevel === 'all') {
        currentSchool = '';
        if (window.location.hash && history.replaceState) {
          history.replaceState(null, null, window.location.pathname);
        }
      }
      applyFilters();
    });
  });

  applyFilters();
  if (currentSchool) {
    setTimeout(() => {
      document.getElementById('courses-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }
}

document.addEventListener('DOMContentLoaded', loadPrograms);
