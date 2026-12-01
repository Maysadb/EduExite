const triageRules = [
  {
    category: "Classroom AV & SMART Board",
    keywords: ["projector", "smart board", "smartboard", "screen", "hdmi", "audio", "speaker", "display", "touch"],
    priority: "High",
    tip: "Verify the SMART Board input source (HDMI 1 / HDMI 2) and ensure the USB touch cable is firmly connected."
  },
  {
    category: "Network & Wi-Fi",
    keywords: ["wifi", "wi-fi", "internet", "network", "disconnected", "slow", "lan", "ethernet", "connection"],
    priority: "Critical",
    tip: "Toggle Wi-Fi off and on, and check whether nearby classroom devices are experiencing the same outage."
  },
  {
    category: "SIS & Accounts",
    keywords: ["powerschool", "schoology", "login", "password", "account", "grades", "attendance", "teams", "email", "portal"],
    priority: "Medium",
    tip: "Confirm you are signing in with your official school credentials or test via an Incognito browser window."
  },
  {
    category: "Hardware & Printers",
    keywords: ["printer", "laptop", "ipad", "keyboard", "mouse", "battery", "toner", "paper", "scanner", "cart"],
    priority: "Low",
    tip: "Check paper trays, power cables, and confirm the laptop is connected to the departmental print server."
  }
];

const defaultSampleTickets = [
  {
    id: "TKT-4821",
    requester: "Nadia Mansour",
    department: "Computer & Science Labs",
    room: "Lab B2",
    description: "Wi-Fi disconnected across all student laptops right before MAP testing session.",
    category: "Network & Wi-Fi",
    priority: "Critical",
    status: "In Progress",
    createdAt: "08:15 AM"
  },
  {
    id: "TKT-4819",
    requester: "Huda Al-Qahtani",
    department: "Middle School",
    room: "Room 204",
    description: "SMART Board touch calibration off and HDMI audio not working.",
    category: "Classroom AV & SMART Board",
    priority: "High",
    status: "Open",
    createdAt: "08:40 AM"
  },
  {
    id: "TKT-4815",
    requester: "Rami Khoury",
    department: "Upper School",
    room: "Room 312",
    description: "Unable to access PowerSchool gradebook portal after password reset.",
    category: "SIS & Accounts",
    priority: "Medium",
    status: "Open",
    createdAt: "09:05 AM"
  },
  {
    id: "TKT-4810",
    requester: "Lina Darwish",
    department: "Administration",
    room: "Registrar Office",
    description: "Department laser printer showing paper jam error and low toner.",
    category: "Hardware & Printers",
    priority: "Low",
    status: "Resolved",
    createdAt: "07:50 AM"
  },
  {
    id: "TKT-4804",
    requester: "Tariq Al-Zahrani",
    department: "Upper School",
    room: "Physics Lab 1",
    description: "Projector flickering during Grade 11 chemistry exam review.",
    category: "Classroom AV & SMART Board",
    priority: "Critical",
    status: "Resolved",
    createdAt: "07:30 AM"
  }
];

function analyzeIssue(text) {
  const cleanText = text.toLowerCase().trim();
  let matched = {
    category: "General IT Support",
    priority: "Medium",
    tip: "An IT technician will review your ticket and follow up shortly."
  };

  for (const rule of triageRules) {
    if (rule.keywords.some(kw => cleanText.includes(kw))) {
      matched = { ...rule };
      break;
    }
  }

  const urgentTriggers = ["exam", "test", "map testing", "urgent", "now", "whole class", "assembly"];
  if (urgentTriggers.some(word => cleanText.includes(word))) {
    matched.priority = "Critical";
  }

  return matched;
}

let tickets = JSON.parse(localStorage.getItem("campus_it_tickets"));
if (!tickets || tickets.length === 0) {
  tickets = [...defaultSampleTickets];
  localStorage.setItem("campus_it_tickets", JSON.stringify(tickets));
}

function saveTickets() {
  localStorage.setItem("campus_it_tickets", JSON.stringify(tickets));
}

const ticketForm = document.getElementById("ticketForm");
const issueInput = document.getElementById("issueDescription");
const triagePreview = document.getElementById("triagePreview");
const detectedCategory = document.getElementById("detectedCategory");
const detectedPriorityBadge = document.getElementById("detectedPriorityBadge");
const detectedTip = document.getElementById("detectedTip");

const ticketsTableBody = document.getElementById("ticketsTableBody");
const emptyState = document.getElementById("emptyState");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");
const categoryBreakdown = document.getElementById("categoryBreakdown");

let triageChartInstance = null;

function renderCategoryChart(counts) {
  const canvas = document.getElementById("categoryChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  const labels = Object.keys(counts);
  const values = Object.values(counts);

  if (triageChartInstance) {
    triageChartInstance.destroy();
  }

  const isDark = document.body.classList.contains("dark-mode");

  triageChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.length ? labels : ["No Data"],
      datasets: [{
        label: "Tickets by Category",
        data: values.length ? values : [0],
        backgroundColor: ["#1d63b8", "#0ea5e9", "#6366f1", "#10b981", "#f59e0b"],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: isDark ? "#cbd5e1" : "#334155", font: { size: 11 } },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: isDark ? "#cbd5e1" : "#334155" },
          grid: { color: isDark ? "#1e293b" : "#e2e8f0" }
        }
      }
    }
  });
}

issueInput.addEventListener("input", () => {
  const val = issueInput.value.trim();
  if (val.length < 4) {
    triagePreview.classList.add("hidden");
    return;
  }

  const result = analyzeIssue(val);
  triagePreview.classList.remove("hidden");
  detectedCategory.textContent = result.category;
  detectedTip.textContent = result.tip;

  detectedPriorityBadge.textContent = result.priority;
  detectedPriorityBadge.className = `pill pill-${result.priority.toLowerCase()}`;
});

ticketForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const requester = document.getElementById("requesterName").value.trim();
  const department = document.getElementById("department").value;
  const room = document.getElementById("roomNumber").value.trim();
  const description = issueInput.value.trim();

  const triage = analyzeIssue(description);

  const newTicket = {
    id: "TKT-" + Math.floor(1000 + Math.random() * 9000),
    requester,
    department,
    room,
    description,
    category: triage.category,
    priority: triage.priority,
    status: "Open",
    createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };

  tickets.unshift(newTicket);
  saveTickets();
  renderAll();

  ticketForm.reset();
  triagePreview.classList.add("hidden");
});

window.updateStatus = function (id, newStatus) {
  tickets = tickets.map(t => (t.id === id ? { ...t, status: newStatus } : t));
  saveTickets();
  renderAll();
};

window.deleteTicket = function (id) {
  tickets = tickets.filter(t => t.id !== id);
  saveTickets();
  renderAll();
};

function renderAll() {
  document.getElementById("kpiTotal").textContent = tickets.length;
  document.getElementById("kpiCritical").textContent = tickets.filter(t => t.priority === "Critical" && t.status !== "Resolved").length;
  document.getElementById("kpiOpen").textContent = tickets.filter(t => t.status !== "Resolved").length;
  document.getElementById("kpiResolved").textContent = tickets.filter(t => t.status === "Resolved").length;

  const counts = {};
  tickets.forEach(t => {
    counts[t.category] = (counts[t.category] || 0) + 1;
  });

  if (Object.keys(counts).length === 0) {
    categoryBreakdown.innerHTML = `<span class="cat-chip">No active category analytics yet</span>`;
  } else {
    categoryBreakdown.innerHTML = Object.entries(counts)
      .map(([cat, count]) => `<span class="cat-chip">${cat}: <strong>${count}</strong></span>`)
      .join("");
  }

  renderCategoryChart(counts);

  const catFilter = filterCategory.value;
  const statFilter = filterStatus.value;

  const filtered = tickets.filter(t => {
    const matchCat = catFilter === "ALL" || t.category === catFilter;
    const matchStat = statFilter === "ALL" || t.status === statFilter;
    return matchCat && matchStat;
  });

  if (filtered.length === 0) {
    ticketsTableBody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  ticketsTableBody.innerHTML = filtered.map(t => `
    <tr>
      <td>
        <span class="ticket-id">${t.id}</span>
        <span class="ticket-loc">${t.department} • ${t.room}</span>
        <span class="ticket-loc">By: ${t.requester} (${t.createdAt})</span>
      </td>
      <td>
        <div class="ticket-desc">${t.description}</div>
        <span class="ticket-cat-tag">${t.category}</span>
      </td>
      <td>
        <span class="pill pill-${t.priority.toLowerCase()}">${t.priority}</span>
      </td>
      <td>
        <select class="status-select" onchange="updateStatus('${t.id}', this.value)">
          <option value="Open" ${t.status === "Open" ? "selected" : ""}>Open</option>
          <option value="In Progress" ${t.status === "In Progress" ? "selected" : ""}>In Progress</option>
          <option value="Resolved" ${t.status === "Resolved" ? "selected" : ""}>Resolved</option>
        </select>
      </td>
      <td>
        <button class="btn-delete" onclick="deleteTicket('${t.id}')" title="Remove ticket">✕</button>
      </td>
    </tr>
  `).join("");
}

filterCategory.addEventListener("change", renderAll);
filterStatus.addEventListener("change", renderAll);

document.getElementById("loadDemoBtn").addEventListener("click", () => {
  tickets = [...defaultSampleTickets];
  saveTickets();
  renderAll();
});

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  if (tickets.length === 0) {
    alert("No tickets available to export.");
    return;
  }

  const headers = ["Ticket ID", "Requester", "Department", "Room", "Category", "Priority", "Status", "Time", "Description"];
  const rows = tickets.map(t => [
    t.id,
    `"${t.requester}"`,
    `"${t.department}"`,
    `"${t.room}"`,
    `"${t.category}"`,
    t.priority,
    t.status,
    t.createdAt,
    `"${t.description.replace(/"/g, '""')}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "School_IT_Tickets_Report.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

const themeBtn = document.getElementById("themeToggleBtn");
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  themeBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  renderAll();
});

renderAll();
