/**
 * Notice Board Search & Category Filtering Module
 * Techno India University
 */

const FALLBACK_NOTICES = [
  {
    "id": "not-01",
    "title": "Admissions Open for Academic Session 2026-27 (UG, PG & Ph.D.)",
    "date": "2026-05-15",
    "category": "Admission",
    "isUrgent": true,
    "summary": "Online applications are now invited for B.Tech, BCA, BBA, MBA, MCA, B.Pharm, Law and Doctoral programs for the upcoming academic session. Merit scholarships available.",
    "link": "admissions.html"
  },
  {
    "id": "not-02",
    "title": "Even Semester End-Term Examinations Timetable Released",
    "date": "2025-05-10",
    "category": "Examination",
    "isUrgent": true,
    "summary": "The comprehensive schedule for Even Semester Theory and Practical Examinations has been published by the Controller of Examinations. Students must download their admit cards by May 20.",
    "link": "index.html#semester-results-section"
  },
  {
    "id": "not-03",
    "title": "Annual Placement Report 2024-25: Highest Package Reaches ₹32 LPA",
    "date": "2025-04-28",
    "category": "General",
    "isUrgent": false,
    "summary": "Techno India University records an exceptional 95% placement rate for the graduating batch with 500+ top recruiters participating in campus recruitment drives.",
    "link": "placements.html"
  },
  {
    "id": "not-04",
    "title": "National Conference on Artificial Intelligence and Robotics (NCAIR-2025)",
    "date": "2025-04-18",
    "category": "Academic",
    "isUrgent": false,
    "summary": "Department of Computer Science invites research papers and presentations from researchers, scholars, and industry leaders for NCAIR 2025.",
    "link": "research.html"
  },
  {
    "id": "not-05",
    "title": "Anakhronos 2025: Grand Annual Cultural Festival Dates Announced",
    "date": "2025-03-30",
    "category": "General",
    "isUrgent": false,
    "summary": "Eastern India's most anticipated university cultural festival, Anakhronos 2025, will be held across 3 days featuring celebrity performances.",
    "link": "campus-life.html"
  },
  {
    "id": "not-06",
    "title": "Notification for Ph.D. Research Eligibility Test (TIU-RET)",
    "date": "2025-03-15",
    "category": "Admission",
    "isUrgent": false,
    "summary": "Eligible candidates seeking admission to Ph.D. programs must register for the upcoming TIU-RET written test and interview.",
    "link": "research.html"
  },
  {
    "id": "not-07",
    "title": "Orientation and Commencement Schedule for Monsoon Semester",
    "date": "2025-02-28",
    "category": "Academic",
    "isUrgent": false,
    "summary": "All newly admitted students are requested to report for the physical induction ceremony and campus walkthrough as per department-wise schedules.",
    "link": "academics.html"
  }
];

let allNotices = [];

async function loadNotices() {
  try {
    const res = await fetch('assets/data/notices.json');
    if (!res.ok) throw new Error('Network error');
    allNotices = await res.json();
  } catch (e) {
    allNotices = FALLBACK_NOTICES;
  }
  renderNotices(allNotices);
  setupNoticeFilters();
}

function renderNotices(notices) {
  const container = document.getElementById('notices-container');
  if (!container) return;

  if (notices.length === 0) {
    container.innerHTML = `
      <div class="py-12 text-center bg-white rounded-2xl shadow-sm border border-slate-200">
        <i class="fa-regular fa-bell-slash text-4xl text-slate-300 mb-3"></i>
        <h4 class="text-lg font-bold text-slate-800">No Circulars Found</h4>
        <p class="text-slate-500 text-sm mt-1">Try resetting the filter or search with different keywords.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = notices.map(notice => `
    <div class="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex-1">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          ${notice.isUrgent ? `
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700 animate-pulse">
              <i class="fa-solid fa-triangle-exclamation mr-1"></i> Urgent
            </span>
          ` : ''}
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
            notice.category === 'Admission' ? 'bg-red-50 text-[#ED2327] border border-red-200' :
            notice.category === 'Examination' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
            notice.category === 'Academic' ? 'bg-blue-50 text-[#002147] border border-blue-200' : 'bg-slate-100 text-slate-700'
          }">
            ${notice.category}
          </span>
          <span class="text-xs text-slate-400 font-medium">
            <i class="fa-regular fa-calendar-days mr-1"></i> ${formatDate(notice.date)}
          </span>
        </div>
        <h4 class="text-lg font-bold text-slate-900 hover:text-[#ED2327] transition-colors">
          ${notice.title}
        </h4>
        <p class="text-sm text-slate-600 mt-1 line-clamp-2">
          ${notice.summary}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <a href="${notice.link}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-[#ED2327] bg-red-50 hover:bg-red-100 transition-colors border border-red-100">
          <span>Read Notice</span>
          <i class="fa-solid fa-chevron-right text-[10px]"></i>
        </a>
      </div>
    </div>
  `).join('');
}

function formatDate(dateStr) {
  try {
    const parts = String(dateStr || '').split('-');
    if (parts.length !== 3) return dateStr;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(dt.getTime())) return dateStr;
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function setupNoticeFilters() {
  const searchInput = document.getElementById('notice-search');
  const catButtons = document.querySelectorAll('.notice-cat-btn');
  let activeCat = 'all';

  function filter() {
    const query = (searchInput?.value || '').toLowerCase().trim();
    const filtered = allNotices.filter(n => {
      const matchesCat = (activeCat === 'all') || (n.category.toLowerCase() === activeCat.toLowerCase());
      const matchesQuery = !query || n.title.toLowerCase().includes(query) || n.summary.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
    renderNotices(filtered);
  }

  if (searchInput) searchInput.addEventListener('input', filter);

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      catButtons.forEach(b => {
        b.classList.remove('bg-[#ED2327]', 'text-white', 'shadow');
        b.classList.add('bg-white', 'text-slate-700', 'border');
      });
      btn.classList.add('bg-[#ED2327]', 'text-white', 'shadow');
      btn.classList.remove('bg-white', 'text-slate-700', 'border');

      activeCat = btn.getAttribute('data-cat');
      filter();
    });
  });
}

document.addEventListener('DOMContentLoaded', loadNotices);
