/**
 * Techno India University - Semester Examination Results & Verification Portal
 * Office of the Controller of Examinations
 */

(function () {
  'use strict';

  // Sample course catalogs by discipline
  const COURSE_CATALOG = {
    'B.Tech in Computer Science & Engineering': [
      { code: 'CS501', title: 'Design & Analysis of Algorithms', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'CS502', title: 'Computer Networks & Distributed Protocols', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'CS503', title: 'Database Management Systems & SQL Engines', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'CS504', title: 'Artificial Intelligence & Neural Architectures', type: 'Theory', credits: 3, grade: 'E', pt: 9 },
      { code: 'CS591', title: 'Advanced Algorithms Laboratory', type: 'Practical', credits: 2, grade: 'O', pt: 10 },
      { code: 'CS592', title: 'Database & Cloud Storage Project Lab', type: 'Practical', credits: 2, grade: 'O', pt: 10 },
      { code: 'CS581', title: 'Industrial Seminar & Technical Presentation', type: 'Sessional', credits: 2, grade: 'E', pt: 9 }
    ],
    'B.Tech in Artificial Intelligence & ML': [
      { code: 'AIML501', title: 'Deep Neural Networks & Representation Learning', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'AIML502', title: 'Natural Language Processing & LLM Foundations', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'AIML503', title: 'Computer Vision & Convolutional Models', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'AIML504', title: 'Robotics Kinematics & Autonomous Systems', type: 'Theory', credits: 3, grade: 'E', pt: 9 },
      { code: 'AIML591', title: 'GPU Computing & PyTorch Lab', type: 'Practical', credits: 2, grade: 'O', pt: 10 },
      { code: 'AIML592', title: 'Computer Vision & OpenCV Lab', type: 'Practical', credits: 2, grade: 'O', pt: 10 }
    ],
    'Bachelor of Computer Applications (BCA)': [
      { code: 'BCA501', title: 'Full Stack Web Architecture & React', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'BCA502', title: 'Cloud Infrastructure & AWS Fundamentals', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BCA503', title: 'Mobile Application Engineering with Flutter', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BCA591', title: 'Full Stack Development Lab', type: 'Practical', credits: 3, grade: 'O', pt: 10 },
      { code: 'BCA592', title: 'Cloud DevOps Capstone Lab', type: 'Practical', credits: 3, grade: 'O', pt: 10 }
    ],
    'Master of Computer Applications (MCA)': [
      { code: 'MCA301', title: 'Enterprise Cloud Systems & Microservices', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'MCA302', title: 'Big Data Engineering & Apache Spark', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'MCA303', title: 'Cyber Defense & Cryptographic Security', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'MCA391', title: 'Enterprise Software Studio', type: 'Practical', credits: 4, grade: 'O', pt: 10 },
      { code: 'MCA392', title: 'Master Dissertation Phase I', type: 'Sessional', credits: 4, grade: 'O', pt: 10 }
    ],
    'Bachelor of Business Administration (BBA)': [
      { code: 'BBA501', title: 'Financial Markets & Investment Banking', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'BBA502', title: 'Consumer Behavior & Digital Brand Strategy', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BBA503', title: 'Business Analytics & Predictive Modeling', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BBA504', title: 'International Business & Trade Laws', type: 'Theory', credits: 3, grade: 'O', pt: 10 },
      { code: 'BBA581', title: 'Corporate Internship Project & Viva', type: 'Sessional', credits: 4, grade: 'O', pt: 10 }
    ],
    'Master of Business Administration (MBA)': [
      { code: 'MBA301', title: 'Strategic Corporate Leadership & Governance', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'MBA302', title: 'Advanced Valuation & Corporate Restructuring', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'MBA303', title: 'Supply Chain Analytics & Global Logistics', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'MBA304', title: 'Fintech Innovations & Digital Banking', type: 'Theory', credits: 3, grade: 'E', pt: 9 },
      { code: 'MBA381', title: 'Executive Management Consulting Capstone', type: 'Sessional', credits: 5, grade: 'O', pt: 10 }
    ],
    'Bachelor of Pharmacy (B.Pharm)': [
      { code: 'BP501T', title: 'Medicinal Chemistry III - Theory', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BP502T', title: 'Industrial Pharmacy II - Theory', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'BP503T', title: 'Pharmacology III - Theory', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'BP504T', title: 'Herbal Drug Technology', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'BP505P', title: 'Medicinal Chemistry Lab', type: 'Practical', credits: 2, grade: 'O', pt: 10 },
      { code: 'BP506P', title: 'Pharmacology Practical Lab', type: 'Practical', credits: 2, grade: 'O', pt: 10 }
    ],
    'default': [
      { code: 'UNIV501', title: 'Advanced Core Discipline Elective I', type: 'Theory', credits: 4, grade: 'O', pt: 10 },
      { code: 'UNIV502', title: 'Applied Computational Methods & Analytics', type: 'Theory', credits: 4, grade: 'E', pt: 9 },
      { code: 'UNIV503', title: 'Professional Ethics & Research Methodology', type: 'Theory', credits: 3, grade: 'O', pt: 10 },
      { code: 'UNIV504', title: 'Interdisciplinary Innovation Studies', type: 'Theory', credits: 3, grade: 'E', pt: 9 },
      { code: 'UNIV591', title: 'Departmental Research Project Lab', type: 'Practical', credits: 3, grade: 'O', pt: 10 },
      { code: 'UNIV581', title: 'Colloquium & Capstone Presentation', type: 'Sessional', credits: 2, grade: 'O', pt: 10 }
    ]
  };

  // Student directory for authentic mock lookups
  const CANDIDATES = [
    { roll: 'TIU/2023/10842', name: 'Debarghya Mukherjee', reg: '230104100984' },
    { roll: '120230010045', name: 'Sneha Chatterjee', reg: '230104101120' },
    { roll: 'TIU/2023/20194', name: 'Anubhav Ghosh', reg: '230104101452' },
    { roll: 'TIU/2023/30512', name: 'Anirban Sengupta', reg: '230104102018' },
    { roll: 'TIU/2023/40891', name: 'Priyanka Roy', reg: '230104103190' },
    { roll: 'TIU/2023/51024', name: 'Rohan Banerjee', reg: '230104104250' }
  ];

  function generateCaptcha() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function initSemesterResults() {
    const form = document.getElementById('results-lookup-form');
    if (!form) return;

    const captchaDisplay = document.getElementById('results-captcha-display');
    const refreshCaptchaBtn = document.getElementById('refresh-captcha-btn');
    const captchaInput = document.getElementById('results-captcha-input');
    const errorMsg = document.getElementById('results-error-msg');

    const tabResultsBtn = document.getElementById('tab-results-btn');
    const tabScrutinyBtn = document.getElementById('tab-scrutiny-btn');

    const modal = document.getElementById('results-grade-card-modal');
    const closeModalBtn = document.getElementById('close-grade-card-btn');
    const printBtn = document.getElementById('print-grade-card-btn');

    // Captcha management
    let currentCaptcha = generateCaptcha();
    if (captchaDisplay) captchaDisplay.textContent = currentCaptcha;
    if (captchaInput) captchaInput.value = currentCaptcha;

    if (refreshCaptchaBtn) {
      refreshCaptchaBtn.addEventListener('click', () => {
        currentCaptcha = generateCaptcha();
        if (captchaDisplay) captchaDisplay.textContent = currentCaptcha;
        if (captchaInput) {
          captchaInput.value = '';
          captchaInput.focus();
        }
      });
    }

    // Tab buttons
    if (tabScrutinyBtn && tabResultsBtn) {
      tabScrutinyBtn.addEventListener('click', () => {
        tabScrutinyBtn.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#ED2327] text-white shadow transition-all flex items-center justify-center gap-2';
        tabResultsBtn.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2';
        if (errorMsg) {
          errorMsg.className = 'p-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-semibold leading-relaxed';
          errorMsg.innerHTML = '<i class="fa-solid fa-circle-info text-amber-400 mr-1.5"></i> <strong>Post Publication Review (PPR) Active:</strong> Eligible candidates may apply for re-evaluation within 15 working days from provisional result publication date. Standard review fee: ₹500 per theoretical paper. Fill the roll number below to proceed.';
          errorMsg.classList.remove('hidden');
        }
      });

      tabResultsBtn.addEventListener('click', () => {
        tabResultsBtn.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#ED2327] text-white shadow transition-all flex items-center justify-center gap-2';
        tabScrutinyBtn.className = 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2';
        if (errorMsg) {
          errorMsg.classList.add('hidden');
        }
      });
    }

    // Modal helpers
    function openModal() {
      if (!modal) return;
      modal.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    // Form submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const rollVal = (document.getElementById('student-roll-no')?.value || '').trim();
      if (!rollVal || rollVal.length < 4) {
        if (errorMsg) {
          errorMsg.className = 'p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold';
          errorMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation mr-1.5"></i> Please enter a valid Student Roll No. or Enrollment ID.';
          errorMsg.classList.remove('hidden');
        }
        return;
      }
      const sessionVal = document.getElementById('exam-session')?.value || '2024 - 2025 (Odd Semester)';
      const programVal = document.getElementById('results-program')?.value || 'B.Tech in Computer Science & Engineering';
      const semesterVal = document.getElementById('results-semester')?.value || 'Semester 5 (Fifth Semester)';
      const enteredCaptcha = (captchaInput?.value || '').trim().toUpperCase();

      // Validate captcha
      if (enteredCaptcha !== currentCaptcha) {
        if (errorMsg) {
          errorMsg.className = 'p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold';
          errorMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation mr-1.5"></i> Invalid security verification code. Please check captcha letters and try again.';
          errorMsg.classList.remove('hidden');
        }
        currentCaptcha = generateCaptcha();
        if (captchaDisplay) captchaDisplay.textContent = currentCaptcha;
        if (captchaInput) {
          captchaInput.value = '';
          captchaInput.focus();
        }
        return;
      }

      if (errorMsg) errorMsg.classList.add('hidden');

      // Resolve candidate name
      const matched = CANDIDATES.find(c => c.roll.toLowerCase() === rollVal.toLowerCase());
      const studentName = matched ? matched.name : (rollVal.includes('10842') ? 'Debarghya Mukherjee' : 'Ujjwal Singh');
      const regNo = matched ? matched.reg : ('230104' + Math.floor(100000 + Math.random() * 900000));

      // Resolve courses
      const courses = COURSE_CATALOG[programVal] || COURSE_CATALOG['default'];

      // Populate Grade Card Modal
      const gcName = document.getElementById('gc-student-name');
      const gcRoll = document.getElementById('gc-roll-no');
      const gcReg = document.getElementById('gc-reg-no');
      const gcProgram = document.getElementById('gc-program-name');
      const gcSemester = document.getElementById('gc-semester-name');
      const gcSession = document.getElementById('gc-session-name');
      const gcBody = document.getElementById('gc-courses-body');
      const gcCredits = document.getElementById('gc-total-credits');
      const gcPoints = document.getElementById('gc-total-points');
      const gcSgpa = document.getElementById('gc-sgpa');
      const gcHash = document.getElementById('gc-hash');
      const gcDate = document.getElementById('gc-date');

      if (gcName) gcName.textContent = studentName;
      if (gcRoll) gcRoll.textContent = rollVal.toUpperCase();
      if (gcReg) gcReg.textContent = regNo;
      if (gcProgram) gcProgram.textContent = programVal;
      if (gcSemester) gcSemester.textContent = semesterVal;
      if (gcSession) gcSession.textContent = sessionVal;

      let totalCredits = 0;
      let totalCreditPoints = 0;

      if (gcBody) {
        gcBody.innerHTML = courses.map(c => {
          const cp = c.credits * c.pt;
          totalCredits += c.credits;
          totalCreditPoints += cp;
          return `
            <tr class="hover:bg-slate-50 transition-colors">
              <td class="py-2.5 px-3.5 font-mono font-bold text-slate-900">${c.code}</td>
              <td class="py-2.5 px-3.5 text-slate-800">${c.title}</td>
              <td class="py-2.5 px-3.5 text-center text-slate-500">${c.type}</td>
              <td class="py-2.5 px-3.5 text-center font-bold text-slate-700">${c.credits}.0</td>
              <td class="py-2.5 px-3.5 text-center">
                <span class="inline-block px-2 py-0.5 rounded font-extrabold text-[11px] ${
                  c.grade === 'O' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                }">${c.grade}</span>
              </td>
              <td class="py-2.5 px-3.5 text-center font-bold">${c.pt}</td>
              <td class="py-2.5 px-3.5 text-right font-mono font-bold text-blue-700">${cp}.0</td>
            </tr>
          `;
        }).join('');
      }

      const sgpa = (totalCreditPoints / totalCredits).toFixed(2);
      if (gcCredits) gcCredits.textContent = totalCredits.toFixed(1);
      if (gcPoints) gcPoints.textContent = totalCreditPoints.toFixed(1);
      if (gcSgpa) gcSgpa.textContent = sgpa;

      // Random verification hash
      if (gcHash) {
        const hash = Array.from(crypto.getRandomValues(new Uint8Array(8)))
          .map(b => b.toString(16).padStart(2, '0').toUpperCase())
          .join('');
        gcHash.textContent = hash;
      }

      if (gcDate) {
        const today = new Date();
        gcDate.textContent = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      }

      // Launch modal
      openModal();
    });
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSemesterResults);
  } else {
    initSemesterResults();
  }
})();
