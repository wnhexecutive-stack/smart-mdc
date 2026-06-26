// app.js - Logic for medical device center guideline portal

// state definition
let appState = {
  currentView: "dashboard",
  activeSectionFilter: "all",
  searchQuery: "",
  activeFlowStep: 0,
  auditProgress: {},
  settings: {
    theme: "emerald",
    mode: "light",
    fontSize: "medium"
  }
};

// Flow roadmap definition steps
const FLOW_STEPS = [
  { title: "1. รับเข้าเครื่องมือ", chapterNum: 21, desc: "ตรวจสอบสภาพ อุปกรณ์ควบ ความสมบูรณ์ และบันทึกประวัติก่อนนำเข้าศูนย์เครื่องมือแพทย์ (Incoming Inspection)" },
  { title: "2. การจัดเก็บรักษา", chapterNum: 22, desc: "เก็บรักษาในคลังควบคุมอุณหภูมิ ความชื้น สภาวะแวดล้อมที่เหมาะสม สะอาด ปราศจากสิ่งปนเปื้อนและสัตว์รบกวน" },
  { title: "3. การหมุนเวียน/ยืม-คืน", chapterNum: 23, desc: "จ่ายเครื่องตามลำดับ First-In, First-Out (FIFO) และจดบันทึกการส่งออกยืมไปยังหน่วยงานผู้รับบริการอย่างละเอียด" },
  { title: "4. การขนส่งส่งมอบ", chapterNum: 25, desc: "บรรจุในกล่องหรือภาชนะที่ป้องกันการติดเชื้อ (Infection Control - IC) ขนส่งอย่างระมัดระวังไม่ให้ตกหล่นเสียหาย" },
  { title: "5. ซ่อมบำรุง/สอบเทียบ", chapterNum: 30, desc: "ซ่อมบำรุงตามมาตรฐานผู้ผลิต สอบเทียบโดยแล็บที่ได้รับการรับรอง ISO/IEC 17025 และตรวจวัดความปลอดภัยทางไฟฟ้า" },
  { title: "6. จำหน่าย/ทำลาย", chapterNum: 27, desc: "คัดแยกเครื่องหมดอายุ/ชำรุดรอแทงจำหน่ายออกจากคลังปกติ และจัดทำบันทึกการทำลายพัสดุตามกฎระเบียบราชการ" }
];

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  loadSettings();
  loadAuditProgress();
  initCustomizer();
  initNavigation();
  initWorkflowSimulator();
  initSearchAndFilter();
  renderDashboard();
  renderGuidelines();
  renderAuditChecklist();
  renderRequiredDocs();
  renderGlossary();
  
  // Register click for sidebar toggle on mobile
  const sidebar = document.getElementById("sidebar");
  document.getElementById("sidebarToggle").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
  
  // Close mobile sidebar when clicking menu items
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
    item.addEventListener("click", () => {
      sidebar.classList.remove("open");
    });
  });
});

// Load preferences from localStorage
function loadSettings() {
  const saved = localStorage.getItem("md_center_settings");
  if (saved) {
    appState.settings = JSON.parse(saved);
  }
  applyCustomizations();
}

// Save preferences to localStorage
function saveSettings() {
  localStorage.setItem("md_center_settings", JSON.stringify(appState.settings));
}

// Load checklists status from localStorage
function loadAuditProgress() {
  const saved = localStorage.getItem("md_center_audit");
  if (saved) {
    appState.auditProgress = JSON.parse(saved);
  } else {
    // Set default all checkboxes to false
    GUIDELINE_DATA.sections.forEach(sec => {
      sec.chapters.forEach(ch => {
        ch.checklists.forEach(chk => {
          appState.auditProgress[chk.id] = false;
        });
      });
    });
    saveAuditProgress();
  }
}

function saveAuditProgress() {
  localStorage.setItem("md_center_audit", JSON.stringify(appState.auditProgress));
}

// Apply visual customizations instantly to DOM
function applyCustomizations() {
  // Reset classes
  document.body.className = "";
  
  // Apply customizations
  document.body.classList.add(`theme-${appState.settings.theme}`);
  document.body.classList.add(`mode-${appState.settings.mode}`);
  document.body.classList.add(`font-${appState.settings.fontSize}`);
  
  // Set active buttons in header customizer
  document.querySelectorAll(".btn-toggle-group button").forEach(btn => {
    btn.classList.remove("active");
  });
  
  document.querySelector(`.mode-${appState.settings.mode}-btn`)?.classList.add("active");
  document.querySelector(`.font-${appState.settings.fontSize}-btn`)?.classList.add("active");
  
  document.querySelectorAll(".color-swatch").forEach(swatch => {
    swatch.classList.remove("active");
  });
  document.querySelector(`.swatch-${appState.settings.theme}`)?.classList.add("active");
}

// Setup customizer click listeners
function initCustomizer() {
  // Theme swatch selectors
  document.querySelectorAll(".color-swatch").forEach(swatch => {
    swatch.addEventListener("click", () => {
      if (swatch.classList.contains("swatch-emerald")) appState.settings.theme = "emerald";
      else if (swatch.classList.contains("swatch-ocean")) appState.settings.theme = "ocean";
      else if (swatch.classList.contains("swatch-purple")) appState.settings.theme = "purple";
      saveSettings();
      applyCustomizations();
      updateChartsColor();
    });
  });

  // Display mode selector
  document.querySelector(".mode-light-btn").addEventListener("click", () => {
    appState.settings.mode = "light";
    saveSettings();
    applyCustomizations();
  });
  document.querySelector(".mode-warm-btn").addEventListener("click", () => {
    appState.settings.mode = "warm";
    saveSettings();
    applyCustomizations();
  });
  document.querySelector(".mode-dark-btn").addEventListener("click", () => {
    appState.settings.mode = "dark";
    saveSettings();
    applyCustomizations();
  });

  // Font size selector
  document.querySelector(".font-small-btn").addEventListener("click", () => {
    appState.settings.fontSize = "small";
    saveSettings();
    applyCustomizations();
  });
  document.querySelector(".font-medium-btn").addEventListener("click", () => {
    appState.settings.fontSize = "medium";
    saveSettings();
    applyCustomizations();
  });
  document.querySelector(".font-large-btn").addEventListener("click", () => {
    appState.settings.fontSize = "large";
    saveSettings();
    applyCustomizations();
  });
}

// Setup view navigation click listeners
function initNavigation() {
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
    item.addEventListener("click", (e) => {
      const view = item.getAttribute("data-view");
      if (view) {
        switchView(view);
      }
    });
  });
}

function switchView(viewName) {
  appState.currentView = viewName;
  
  // Toggle sidebar items active status
  document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
    if (item.getAttribute("data-view") === viewName) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Toggle view panels in body
  document.querySelectorAll(".view-panel").forEach(panel => {
    if (panel.id === `${viewName}View`) {
      panel.classList.add("active");
    } else {
      panel.classList.remove("active");
    }
  });

  // Update top navigation indicator text
  const indicator = document.getElementById("navIndicator");
  let headerText = "หน้าแรกระบบ";
  if (viewName === "dashboard") headerText = "แผงควบคุมระบบ (Dashboard Hub)";
  else if (viewName === "guidelines") headerText = "คู่มือแนวทางฉบับเต็ม (Guidelines)";
  else if (viewName === "audit") headerText = "ระบบประเมินตนเอง (Compliance Audit Check)";
  else if (viewName === "docs") headerText = "เอกสารที่จำเป็นต้องจัดทำ (Required Records)";
  else if (viewName === "glossary") headerText = "พจนานุกรมและนิยามศัพท์ (Glossary Glossary)";
  
  indicator.innerText = headerText;
  
  // Re-run specific renders if needed
  if (viewName === "dashboard") {
    renderDashboard();
  } else if (viewName === "docs") {
    renderRequiredDocs();
  }
}

// Setup simulator navigation clicks
function initWorkflowSimulator() {
  const steps = document.querySelectorAll(".flow-step-node");
  steps.forEach(step => {
    step.addEventListener("click", () => {
      const index = parseInt(step.getAttribute("data-step"));
      selectWorkflowStep(index);
    });
  });
  
  // Initial select
  selectWorkflowStep(0);
}

function selectWorkflowStep(index) {
  appState.activeFlowStep = index;
  
  // Update UI nodes
  const steps = document.querySelectorAll(".flow-step-node");
  steps.forEach((step, i) => {
    if (i === index) {
      step.classList.add("active");
    } else {
      step.classList.remove("active");
    }
  });
  
  // Update progress line in UI
  const progressLine = document.getElementById("flowProgressLine");
  const percent = (index / (steps.length - 1)) * 100;
  progressLine.style.width = `${percent}%`;
  
  // Update detail card content
  const stepInfo = FLOW_STEPS[index];
  const container = document.getElementById("flowContentViewer");
  
  // Search for the actual chapter to link to
  let targetChapter = null;
  GUIDELINE_DATA.sections.forEach(sec => {
    sec.chapters.forEach(ch => {
      if (ch.num === stepInfo.chapterNum) {
        targetChapter = ch;
      }
    });
  });
  
  let linkHtml = "";
  if (targetChapter) {
    linkHtml = `<button onclick="jumpToChapter(${stepInfo.chapterNum})" class="filter-chip active" style="margin-top:12px; border:none; outline:none; display:inline-flex; align-items:center; gap:6px;">อ่านรายละเอียดในบทที่ ${stepInfo.chapterNum} <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></button>`;
  }

  container.innerHTML = `
    <div class="flow-content-title">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
      <span>ขั้นตอน: ${stepInfo.title} (บทบัญญัติที่ ${stepInfo.chapterNum})</span>
    </div>
    <div class="flow-content-desc">${stepInfo.desc}</div>
    ${linkHtml}
  `;
}

// Global function to jump directly to a chapter in guideline view
window.jumpToChapter = function(num) {
  appState.activeSectionFilter = "all";
  appState.searchQuery = "";
  
  // Reset filter chips in guidelines page
  document.querySelectorAll(".filter-chip").forEach(chip => {
    if (chip.getAttribute("data-sec") === "all") {
      chip.classList.add("active");
    } else {
      chip.classList.remove("active");
    }
  });
  
  // Reset search box in UI
  const searchBox = document.getElementById("guidelineSearch");
  if (searchBox) searchBox.value = "";
  
  switchView("guidelines");
  renderGuidelines();
  
  // Scroll to chapter card
  setTimeout(() => {
    const card = document.getElementById(`chapter-card-${num}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.style.borderColor = "var(--primary)";
      card.style.boxShadow = "0 0 20px var(--primary-glow)";
      setTimeout(() => {
        card.style.borderColor = "var(--glass-border)";
        card.style.boxShadow = "var(--shadow-sm)";
      }, 2500);
    }
  }, 100);
};

// Search & filter inputs configuration
function initSearchAndFilter() {
  // Guidelines Search
  const searchBox = document.getElementById("guidelineSearch");
  searchBox.addEventListener("input", (e) => {
    appState.searchQuery = e.target.value.trim().toLowerCase();
    renderGuidelines();
  });
  
  // Section filters
  document.querySelectorAll(".filter-tabs-row .filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-tabs-row .filter-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      appState.activeSectionFilter = chip.getAttribute("data-sec");
      renderGuidelines();
    });
  });
}

// Compute compliance statistics
function computeStats() {
  let total = 0;
  let audited = 0;
  
  GUIDELINE_DATA.sections.forEach(sec => {
    sec.chapters.forEach(ch => {
      ch.checklists.forEach(chk => {
        total++;
        if (appState.auditProgress[chk.id]) {
          audited++;
        }
      });
    });
  });
  
  const percentage = total > 0 ? Math.round((audited / total) * 100) : 0;
  
  // Count required documents total and verified count
  let totalDocs = 0;
  let readyDocs = 0;
  
  GUIDELINE_DATA.sections.forEach(sec => {
    sec.chapters.forEach(ch => {
      totalDocs += ch.documents.length;
      // If all checklists of the chapter are true, then the documents are ready
      const allPassed = ch.checklists.every(chk => appState.auditProgress[chk.id] === true);
      if (allPassed) {
        readyDocs += ch.documents.length;
      }
    });
  });
  
  return {
    totalChecklists: total,
    auditedChecklists: audited,
    compliancePercentage: percentage,
    totalDocs: totalDocs,
    readyDocs: readyDocs
  };
}

// -------------------------------------------------------------
// RENDERERS
// -------------------------------------------------------------

// Render Homepage Dashboard View
function renderDashboard() {
  const stats = computeStats();
  
  // Update summary numbers in UI
  document.getElementById("statTotalSections").innerText = GUIDELINE_DATA.sections.length;
  document.getElementById("statTotalChapters").innerText = GUIDELINE_DATA.sections.reduce((acc, sec) => acc + sec.chapters.length, 0);
  document.getElementById("statAuditProgress").innerText = `${stats.auditedChecklists}/${stats.totalChecklists}`;
  document.getElementById("statRequiredDocs").innerText = `${stats.readyDocs}/${stats.totalDocs}`;
  
  // Update progress card bars
  document.getElementById("barAudit").style.width = `${(stats.auditedChecklists / stats.totalChecklists) * 100}%`;
  document.getElementById("barDocs").style.width = `${(stats.readyDocs / stats.totalDocs) * 100}%`;
  
  // Update Circular Progress Gauge
  const ringFill = document.getElementById("dashRingFill");
  const strokeDashOffset = 440 - (440 * stats.compliancePercentage) / 100;
  ringFill.style.strokeDashoffset = strokeDashOffset;
  document.getElementById("dashRingPercent").innerText = `${stats.compliancePercentage}%`;
  
  // Render descriptive text status based on score
  const statusEl = document.getElementById("dashComplianceStatus");
  const hintEl = document.getElementById("dashComplianceHint");
  
  if (stats.compliancePercentage === 100) {
    statusEl.innerHTML = `<span style="color:var(--success)">ผ่านการรับรองระบบคุณภาพสูงสุด</span>`;
    hintEl.innerText = "ศูนย์เครื่องมือแพทย์ของคุณปฏิบัติตามมาตรฐานครบถ้วน 100%";
  } else if (stats.compliancePercentage >= 80) {
    statusEl.innerHTML = `<span style="color:var(--success)">มีความพร้อมมาตรฐานระดับสูง</span>`;
    hintEl.innerText = `บรรลุข้อกำหนด ${stats.auditedChecklists} หัวข้อจากทั้งหมด มีความพร้อมสำหรับประเมินผลจริง`;
  } else if (stats.compliancePercentage >= 50) {
    statusEl.innerHTML = `<span style="color:var(--warning)">กำลังพัฒนาระบบมาตรฐาน</span>`;
    hintEl.innerText = "โปรดดำเนินการปรับปรุงงานเอกสารและการควบคุมเครื่องมือแพทย์ในจุดที่ค้างอยู่";
  } else {
    statusEl.innerHTML = `<span style="color:var(--danger)">เริ่มต้นปรับแต่งระบบจัดการ</span>`;
    hintEl.innerText = "ข้อกำหนดส่วนใหญ่ยังไม่ได้รับการประเมิน โปรดใช้งานระบบเช็คลิสต์ตรวจประเมินตนเอง";
  }

  // Update badge counter in sidebar menu
  const sidebarAuditBadge = document.getElementById("sidebarAuditBadge");
  if (sidebarAuditBadge) {
    sidebarAuditBadge.innerText = `${stats.compliancePercentage}%`;
  }
}

// Render Full-text Guideline Chapters View
function renderGuidelines() {
  const container = document.getElementById("guidelineResultsContainer");
  container.innerHTML = "";
  
  let sectionsFound = 0;
  
  GUIDELINE_DATA.sections.forEach(sec => {
    // Filter section
    if (appState.activeSectionFilter !== "all" && sec.id !== appState.activeSectionFilter) {
      return;
    }
    
    // Search chapters inside this section
    const filteredChapters = sec.chapters.filter(ch => {
      if (appState.searchQuery === "") return true;
      
      const inTitle = ch.title.toLowerCase().includes(appState.searchQuery);
      const inContent = ch.content.toLowerCase().includes(appState.searchQuery);
      const inNum = ch.num.toString() === appState.searchQuery;
      const inObligation = ch.obligations.some(ob => ob.toLowerCase().includes(appState.searchQuery));
      const inDocs = ch.documents.some(doc => doc.toLowerCase().includes(appState.searchQuery));
      
      return inTitle || inContent || inNum || inObligation || inDocs;
    });
    
    if (filteredChapters.length === 0) return;
    
    sectionsFound++;
    
    // Create section element
    const secEl = document.createElement("div");
    secEl.className = "guideline-section-wrapper";
    secEl.innerHTML = `
      <div class="section-header-banner">
        ${sec.icon}
        <h2>${sec.title}</h2>
      </div>
      <div class="guideline-container" style="margin-top:20px; margin-bottom:40px;"></div>
    `;
    
    const chaptersContainer = secEl.querySelector(".guideline-container");
    
    filteredChapters.forEach(ch => {
      const chEl = document.createElement("div");
      chEl.className = "chapter-card";
      chEl.id = `chapter-card-${ch.num}`;
      
      // Determine if this chapter is fully audited
      const allAudited = ch.checklists.every(chk => appState.auditProgress[chk.id] === true);
      const statusText = allAudited ? "ประเมินเสร็จสิ้น" : "อยู่ระหว่างปรับปรุง";
      const statusClass = allAudited ? "audited" : "pending";
      const iconCheck = allAudited 
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="feather"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="feather"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

      // Convert obligations to bullet list HTML
      const obligationsHtml = ch.obligations.map(ob => `<li>${ob}</li>`).join("");
      
      // Convert document requirements to Tags HTML
      const docsHtml = ch.documents.map(doc => `
        <span class="doc-tag">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          ${doc}
        </span>
      `).join("");
      
      // Checkbox Switch logic for this chapter
      const switchHtml = ch.checklists.map(chk => {
        const isChecked = appState.auditProgress[chk.id] ? "checked" : "";
        return `
          <label class="audit-switch">
            <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">${chk.text}</span>
            <input type="checkbox" data-chk-id="${chk.id}" onchange="toggleAuditCheckbox('${chk.id}', this.checked)" ${isChecked}>
            <div class="switch-track">
              <div class="switch-thumb"></div>
            </div>
          </label>
        `;
      }).join("");

      chEl.innerHTML = `
        <div class="chapter-card-header">
          <div class="chapter-title-group">
            <div class="chapter-num">หัวข้อที่ ${ch.num}</div>
            <h3 class="chapter-title">${ch.title}</h3>
          </div>
          <span class="page-tag">หน้า ${ch.page}</span>
        </div>
        
        <div class="chapter-desc">${ch.content}</div>
        
        <div class="chapter-detail-grid">
          <div class="detail-block">
            <div class="detail-block-title">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon><line x1="12" y1="22" x2="12" y2="15.5"></line><polyline points="22 8.5 12 15.5 2 8.5"></polyline><polyline points="2 15.5 12 8.5 22 15.5"></polyline><line x1="12" y1="2" x2="12" y2="8.5"></line></svg>
              <span>ข้อกำหนดโรงพยาบาลและวิธีกระทำ</span>
            </div>
            <ul class="detail-list">
              ${obligationsHtml}
            </ul>
          </div>
          
          <div class="detail-block">
            <div class="detail-block-title">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              <span>เอกสารและบันทึกข้อมูลที่จำเป็น</span>
            </div>
            <div class="doc-tags-container">
              ${docsHtml || `<span style="font-size:0.85rem; color:var(--text-muted); font-style:italic;">ไม่มีระบุเอกสารเฉพาะ</span>`}
            </div>
          </div>
        </div>
        
        <div class="chapter-audit-section">
          <div class="audit-status-indicator ${statusClass}">
            ${iconCheck}
            <span>สถานะคุณภาพ: ${statusText}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
            ${switchHtml}
          </div>
        </div>
      `;
      
      chaptersContainer.appendChild(chEl);
    });
    
    container.appendChild(secEl);
  });
  
  if (sectionsFound === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:64px; background-color:var(--bg-card); border:1px dashed var(--border-color); border-radius:var(--radius-md);">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-muted); margin-bottom:16px;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <p style="font-weight:700; font-size:1.15rem; color:var(--text-main);">ไม่พบหัวข้อคำแนะนำที่ค้นหา</p>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-top:8px;">ลองใช้คำค้นหาทั่วไป หรือเปลี่ยนตัวเลือกคัดกรองส่วนของเอกสาร</p>
      </div>
    `;
  }
}

// Global checkbox change event handler
window.toggleAuditCheckbox = function(chkId, isChecked) {
  appState.auditProgress[chkId] = isChecked;
  saveAuditProgress();
  
  // Re-sync dashboard metrics without full page reload
  renderDashboard();
  
  // Sync the visual checked state of other views
  const counterparts = document.querySelectorAll(`input[data-chk-id="${chkId}"]`);
  counterparts.forEach(el => {
    el.checked = isChecked;
  });
  
  // Recalculate status of counterpart elements
  const parentCard = counterparts[0]?.closest(".chapter-card");
  if (parentCard) {
    const parentChNum = parentCard.id.split("-").pop();
    // Search the actual chapter from data to ensure status update matches definition
    let actualCh = null;
    GUIDELINE_DATA.sections.forEach(sec => {
      sec.chapters.forEach(ch => {
        if (ch.num == parentChNum) actualCh = ch;
      });
    });
    
    if (actualCh) {
      const allPassed = actualCh.checklists.every(chk => appState.auditProgress[chk.id] === true);
      const indicator = parentCard.querySelector(".audit-status-indicator");
      if (indicator) {
        if (allPassed) {
          indicator.className = "audit-status-indicator audited";
          indicator.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="feather"><polyline points="20 6 9 17 4 12"></polyline></svg> <span>สถานะคุณภาพ: ประเมินเสร็จสิ้น</span>`;
        } else {
          indicator.className = "audit-status-indicator pending";
          indicator.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="feather"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> <span>สถานะคุณภาพ: อยู่ระหว่างปรับปรุง</span>`;
        }
      }
    }
  }
};

// Render Self-Audit Checklists page
function renderAuditChecklist() {
  const container = document.getElementById("auditChecklistContainer");
  container.innerHTML = "";
  
  GUIDELINE_DATA.sections.forEach(sec => {
    const groupEl = document.createElement("div");
    groupEl.className = "audit-section-group";
    
    // Count checklists inside this section
    let secTotal = 0;
    let secPassed = 0;
    sec.chapters.forEach(ch => {
      ch.checklists.forEach(chk => {
        secTotal++;
        if (appState.auditProgress[chk.id]) secPassed++;
      });
    });
    
    groupEl.innerHTML = `
      <div class="audit-section-header">
        <h3 class="audit-section-title">
          ${sec.title}
        </h3>
        <span class="audit-section-progress">ผ่านการประเมิน ${secPassed}/${secTotal} หัวข้อ</span>
      </div>
      <div class="audit-list-group"></div>
    `;
    
    const listGroup = groupEl.querySelector(".audit-list-group");
    
    sec.chapters.forEach(ch => {
      ch.checklists.forEach(chk => {
        const itemEl = document.createElement("div");
        itemEl.className = "audit-row-item";
        
        const isChecked = appState.auditProgress[chk.id] ? "checked" : "";
        
        itemEl.innerHTML = `
          <div class="audit-num-tag">บทที่ ${ch.num}</div>
          <div class="audit-text-desc">${chk.text}</div>
          <div style="display:flex; justify-content:flex-end;">
            <label class="custom-checkbox">
              <input type="checkbox" data-chk-id="${chk.id}" onchange="toggleAuditCheckbox('${chk.id}', this.checked)" ${isChecked}>
              <span class="checkmark">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </span>
            </label>
          </div>
        `;
        
        listGroup.appendChild(itemEl);
      });
    });
    
    container.appendChild(groupEl);
  });
}

// Render Document Checklist view (Required Records)
function renderRequiredDocs() {
  const container = document.getElementById("requiredDocsContainer");
  container.innerHTML = "";
  
  const table = document.createElement("table");
  table.className = "document-table";
  table.innerHTML = `
    <thead>
      <tr>
        <th style="width: 80px;">บทบัญญัติ</th>
        <th>ชื่อเอกสาร/บันทึกการปฏิบัติงาน</th>
        <th>บทบัญญัติการจัดการที่อ้างอิง</th>
        <th style="width: 140px; text-align: center;">สถานะความพร้อม</th>
      </tr>
    </thead>
    <tbody id="requiredDocsTableBody"></tbody>
  `;
  
  const tbody = table.querySelector("tbody");
  
  GUIDELINE_DATA.sections.forEach(sec => {
    sec.chapters.forEach(ch => {
      ch.documents.forEach(doc => {
        const tr = document.createElement("tr");
        
        // Determine document readiness based on compliance check of chapter
        const chAudited = ch.checklists.every(chk => appState.auditProgress[chk.id] === true);
        const statusBadge = chAudited 
          ? `<span class="audit-status-badge status-badge-yes"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> พร้อมใช้งาน</span>`
          : `<span class="audit-status-badge status-badge-no"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> ข้อมูลยังไม่เสร็จ</span>`;
        
        tr.innerHTML = `
          <td class="audit-num-tag">บทที่ ${ch.num}</td>
          <td style="font-weight: 600;">${doc}</td>
          <td>
            <a href="javascript:void(0)" onclick="jumpToChapter(${ch.num})" style="color:var(--primary); text-decoration:none; font-weight:700;">
              ${ch.title}
            </a>
          </td>
          <td style="text-align: center;">${statusBadge}</td>
        `;
        
        tbody.appendChild(tr);
      });
    });
  });
  
  container.appendChild(table);
}

// Render glossary terms page
function renderGlossary() {
  const container = document.getElementById("glossaryGridContainer");
  container.innerHTML = "";
  
  // Extraction of terms from section 1 chapter 3 definitions
  const definitions = [
    { term: "ศูนย์เครื่องมือแพทย์ (Medical Device Center)", def: "ศูนย์ปฏิบัติการด้านเครื่องมือแพทย์ เพื่อเป็นศูนย์กลางการรวบรวมและหมุนเวียนเครื่องมือแพทย์ใช้ระหว่างหอผู้ป่วย มีกระบวนการจัดการในด้านการใช้งาน การซ่อมแซม บำรุงรักษา ทดสอบมาตรฐาน และการจัดเก็บให้มีประสิทธิภาพพร้อมใช้อยู่เสมอ" },
    { term: "เครื่องมือแพทย์ (Medical Device)", def: "เครื่องมือเครื่องใช้ เครื่องกล ผลิตภัณฑ์ ซอฟต์แวร์ น้ำยาตรวจปฏิบัติการ หรือวัตถุใดๆ ที่มุ่งหมายเพื่อการบำบัด รักษา ติดตาม วินิจฉัย โรคหรืออาการบาดเจ็บของมนุษย์ หรือการคุมกำเนิด" },
    { term: "ความเสี่ยงสูง (High Risk Medical Device)", def: "เครื่องมือช่วยชีวิต เครื่องช่วยฟื้นชีพ เฝ้าระวังภาวะวิกฤต เช่น เครื่องช่วยหายใจ (Ventilator), เครื่องปั๊มหัวใจ (Defibrillator) ซึ่งหากเครื่องมือชำรุดเสียหายหรือถูกใช้งานผิดวิธี จะส่งผลให้ผู้ป่วยเป็นอันตรายรุนแรงถึงแก่ชีวิตได้ทันที" },
    { term: "ความเสี่ยงกลาง (Medium Risk Medical Device)", def: "เครื่องมือที่ใช้สำหรับการวินิจฉัยโรค ตรวจหา หรือควบคุมสภาวะของคนไข้ เช่น เครื่องตรวจวัดชีพจร, เครื่องวิเคราะห์ผลเลือด ซึ่งหากคลาดเคลื่อนหรือวัดผลผิดปกติจะมีผลสำคัญต่อการรักษา แต่ไม่ก่ออันตรายร้ายแรงโดยทันที" },
    { term: "ความเสี่ยงต่ำ (Low Risk Medical Device)", def: "เครื่องมือและอุปกรณ์สนับสนุนอื่นๆ ที่เกี่ยวข้อง มีความเสี่ยงต่อการเกิดอันตรายและข้อบกพร่องตามลักษณะการใช้งานทั่วไปอยู่ในระดับต่ำ" },
    { term: "เครื่องมือแพทย์ที่มีกำลัง (Active Medical Device)", def: "เครื่องมือแพทย์ที่ต้องอาศัยแหล่งพลังงานไฟฟ้าหรือแหล่งพลังงานอื่นๆ ในการทำงาน (เช่น ใช้แบตเตอรี่, ไฟกระแสสลับ) โดยการทำงานเกี่ยวข้องกับการเปลี่ยนรูปของพลังงานนั้นส่งผ่านไปยังร่างกายผู้ป่วย" },
    { term: "การแจ้งเตือนความปลอดภัย (Field Safety Notice)", def: "การสื่อสารอย่างเป็นทางการของบริษัทผู้ผลิตหรือหน่วยงานกลาง ไปยังหน่วยงานผู้ใช้งานเครื่องมือแพทย์ ในประเด็นเรื่องการปรับแต่งความปลอดภัย การระวังข้อบกพร่อง หรือมาตรการการปฏิบัติงานกรณีเกิดปัญหาระบบ" },
    { term: "การปฏิบัติการแก้ไข (Field Corrective Action)", def: "การดำเนินการปรับปรุง ปรับแต่ง แก้ไขซอฟต์แวร์ หรือการเรียกคืนเครื่องมือแพทย์ตามคำสั่งเฉพาะของผู้ผลิต เพื่อควบคุมและลดผลกระทบอันตรายที่อาจเกิดขึ้นต่อชีวิตและสุขภาพผู้ป่วย" },
    { term: "การเรียกคืน (Recall)", def: "กระบวนการแจ้งเรียกคืนเครื่องมือแพทย์ที่นำส่งไปใช้งานในวอร์ดต่างๆ กลับสู่ศูนย์กลางเนื่องจากตรวจพบข้อบกพร่อง ล่าช้า หรือพบลักษณะอันตรายในการทำงาน รวมถึงกรณีที่พบว่าอุปกรณ์วัดผลที่นำมาสอบเทียบนั้นหมดอายุมาตรฐาน" },
    { term: "คุณสมบัติการติดตั้ง (Installation Qualification: IQ)", def: "การพิสูจน์และบันทึกรายงานด้วยเอกสารยืนยันความถูกต้องว่าการติดตั้งเครื่องมือแพทย์ อุปกรณ์ต่อพ่วง สภาพแวดล้อม และระบบสาธารณูปโภควิศวกรรมทางท่อ/สายไฟเป็นไปตามมาตรฐานการออกแบบของผู้ผลิต" }
  ];
  
  definitions.forEach(item => {
    const card = document.createElement("div");
    card.className = "glossary-card";
    card.innerHTML = `
      <div class="glossary-term">${item.term}</div>
      <div class="glossary-definition">${item.def}</div>
    `;
    container.appendChild(card);
  });
}

// Update charts color dynamically if we switch accent color themes
function updateChartsColor() {
  // SVG dash ring fill transition
  const ringFill = document.getElementById("dashRingFill");
  if (ringFill) {
    ringFill.style.transition = "none";
    setTimeout(() => {
      ringFill.style.transition = "stroke-dashoffset 0.8s ease";
    }, 50);
  }
}
