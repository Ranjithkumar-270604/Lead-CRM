let leads = JSON.parse(localStorage.getItem("leads")) || [];
let currentLeadId = null;


function saveLeads() {
  localStorage.setItem("leads", JSON.stringify(leads));
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function addLead() {
  const lead = {
    id: Date.now(),
    leadName: document.getElementById("leadName").value,
    businessName: document.getElementById("businessName").value,
    service: document.getElementById("service").value,
    city: document.getElementById("city").value,
    budget: document.getElementById("budget").value,
    stage: "New",
    owner: document.getElementById("owner").value || "Unassigned",
    lastUpdated: getToday(),
    notes: "",
    followUp: ""
  };

  if (!lead.leadName || !lead.businessName) {
    alert("Lead Name & Business Name required!");
    return;
  }

  leads.push(lead);
  saveLeads();
  renderLeads();
}

function renderLeads() {
  const table = document.getElementById("leadTable");
  const filter = document.getElementById("stageFilter").value;
  const search = document.getElementById("searchInput").value.toLowerCase();

  table.innerHTML = "";

  let filtered = leads;
  if (filter !== "All") {
    filtered = leads.filter(l => l.stage === filter);
  }
 
if (search) {
  filtered = filtered.filter(l => 
    l.leadName.toLowerCase().includes(search) ||
    l.businessName.toLowerCase().includes(search)
  );
}

  filtered.forEach(lead => {
    const row = `
      <tr>
        <td>${lead.leadName}</td>
        <td>${lead.businessName}</td>
        <td>${lead.service}</td>
        <td>${lead.city}</td>
        <td>₹${lead.budget || 0}</td>
        <td class="${formatClass(lead.stage)}">
          <select onchange="updateStage(${lead.id}, this.value)">
            ${getStageOptions(lead.stage)}
          </select>
        </td>
        <td><b>${lead.owner}</b></td>
        <td>${lead.lastUpdated}</td>
        <td>
          <button onclick="openModal(${lead.id})">Edit</button>
          <button onclick="deleteLead(${lead.id})">Delete</button>
        </td>
      </tr>
    `;
    table.innerHTML += row;
  });

  updateSummary();
}

function formatClass(stage) {
  return stage.replace(/\s/g, "");
}

function getStageOptions(current) {
  const stages = ["New","Contacted","Proposal Sent","Negotiation","Closed Won","Closed Lost"];
  return stages.map(s =>
    `<option ${s === current ? "selected" : ""}>${s}</option>`
  ).join("");
}

function updateStage(id, stage) {
  const lead = leads.find(l => l.id === id);
  lead.stage = stage;
  lead.lastUpdated = getToday();
  saveLeads();
  renderLeads();
}

function deleteLead(id) {
  leads = leads.filter(l => l.id !== id);
  saveLeads();
  renderLeads();
}

function openModal(id) {
  currentLeadId = id;
  const lead = leads.find(l => l.id === id);

  document.getElementById("notes").value = lead.notes;
  document.getElementById("followUp").value = lead.followUp;

  document.getElementById("modal").style.display = "block";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

function saveNotes() {
  const lead = leads.find(l => l.id === currentLeadId);

  lead.notes = document.getElementById("notes").value;
  lead.followUp = document.getElementById("followUp").value;
  lead.lastUpdated = getToday();

  saveLeads();
  closeModal();
  renderLeads();
}

function updateSummary() {
  const stages = ["New","Contacted","Proposal Sent","Negotiation","Closed Won","Closed Lost"];
  let text = "";

  stages.forEach(stage => {
    const count = leads.filter(l => l.stage === stage).length;
    text += `${stage}: ${count} | `;
  });

  document.getElementById("summary").innerText = text;
}

renderLeads();