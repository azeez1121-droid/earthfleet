const equipment = [
  {
    id: "jcb",
    symbol: "JCB",
    name: "JCB Backhoe Loader",
    image: "assets/jcb-backhoe.svg",
    rate: 1250,
    available: 18,
    fit: "Digging, trenching, site cleanup",
    operator: "Ramesh K.",
    eta: 26,
  },
  {
    id: "excavator",
    symbol: "EX",
    name: "Hydraulic Excavator",
    image: "assets/excavator.svg",
    rate: 2250,
    available: 9,
    fit: "Deep excavation and basement work",
    operator: "Naveen P.",
    eta: 38,
  },
  {
    id: "crane",
    symbol: "CR",
    name: "Mobile Crane",
    image: "assets/mobile-crane.svg",
    rate: 3100,
    available: 6,
    fit: "Steel lifting and erection",
    operator: "Sajid A.",
    eta: 44,
  },
  {
    id: "roller",
    symbol: "RL",
    name: "Road Roller",
    image: "assets/road-roller.svg",
    rate: 1600,
    available: 11,
    fit: "Compaction and road layers",
    operator: "Mahesh B.",
    eta: 31,
  },
  {
    id: "tipper",
    symbol: "TP",
    name: "Tipper Truck",
    image: "assets/tipper-truck.svg",
    rate: 1450,
    available: 22,
    fit: "Aggregate and debris movement",
    operator: "Imran S.",
    eta: 22,
  },
  {
    id: "pump",
    symbol: "CP",
    name: "Concrete Pump",
    image: "assets/concrete-pump.svg",
    rate: 2800,
    available: 4,
    fit: "Slab and column concrete pour",
    operator: "Ajay V.",
    eta: 51,
  },
];

const partners = [
  { name: "Sri Sai Earthmovers", area: "Kukatpally", distance: 7, rating: 4.9 },
  { name: "Metro Infra Machines", area: "Madhapur", distance: 11, rating: 4.7 },
  { name: "Bharat Lift & Load", area: "Shamshabad", distance: 18, rating: 4.8 },
];

const history = [
  { id: "EF-2048", equipment: "JCB Backhoe Loader", site: "Gachibowli Phase 2", status: "En route" },
  { id: "EF-2039", equipment: "Tipper Truck", site: "Kondapur bridge work", status: "Completed" },
  { id: "EF-2035", equipment: "Road Roller", site: "Financial District road", status: "In progress" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\u20b9/g, "Rs. ");

const state = {
  selectedEquipment: equipment[0],
  history: [...history],
};

const equipmentGrid = document.querySelector("#equipment-grid");
const fleetCards = document.querySelector("#fleet-cards");
const partnerList = document.querySelector("#partner-list");
const bookingHistory = document.querySelector("#booking-history");
const estimateTotal = document.querySelector("#estimate-total");
const estimateLines = document.querySelector("#estimate-lines");
const selectedRate = document.querySelector("#selected-rate");
const durationInput = document.querySelector("#duration");
const durationValue = document.querySelector("#duration-value");
const distanceInput = document.querySelector("#distance");
const distanceValue = document.querySelector("#distance-value");
const bookingForm = document.querySelector("#booking-form");
const nearestButton = document.querySelector("#nearest-btn");
const refreshFleet = document.querySelector("#refresh-fleet");
const startDate = document.querySelector("#start-date");

const activeImage = document.querySelector("#active-image");
const activeMachine = document.querySelector("#active-machine");
const activeOperator = document.querySelector("#active-operator");
const activeEta = document.querySelector("#active-eta");

function setDefaultDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  startDate.value = tomorrow.toISOString().slice(0, 10);
}

function renderEquipmentOptions() {
  equipmentGrid.innerHTML = equipment
    .map(
      (item) => `
        <button class="equipment-option ${item.id === state.selectedEquipment.id ? "active" : ""}" type="button" data-equipment="${item.id}">
          <span class="equipment-thumb">
            <img src="${item.image}" alt="${item.name}" />
          </span>
          <span>
            <strong>${item.name}</strong>
            <span>${formatCurrency(item.rate)}/hr | ${item.available} nearby</span>
          </span>
        </button>
      `,
    )
    .join("");
}

function renderFleetCards() {
  fleetCards.innerHTML = equipment
    .map((item) => {
      const stock = Math.min(100, item.available * 5);
      return `
        <article class="fleet-card">
          <div class="fleet-top">
            <strong>${item.name}</strong>
            <span>${formatCurrency(item.rate)}/hr</span>
          </div>
          <p>${item.fit}</p>
          <div class="fleet-meter" aria-label="${item.available} available">
            <span style="width: ${stock}%"></span>
          </div>
          <span>${item.available} available | ETA ${item.eta} min</span>
        </article>
      `;
    })
    .join("");
}

function renderPartners(sortByNearest = false) {
  const rows = [...partners].sort((a, b) =>
    sortByNearest ? a.distance - b.distance : b.rating - a.rating,
  );

  partnerList.innerHTML = rows
    .map(
      (partner) => `
        <article class="partner-card">
          <div>
            <strong>${partner.name}</strong>
            <span>${partner.area} | ${partner.distance} km away</span>
          </div>
          <small>${partner.rating}</small>
        </article>
      `,
    )
    .join("");
}

function renderHistory() {
  bookingHistory.innerHTML = state.history
    .map(
      (booking) => `
        <article class="booking-row">
          <strong>${booking.id}</strong>
          <span>${booking.equipment} | ${booking.site}</span>
          <em>${booking.status}</em>
        </article>
      `,
    )
    .join("");
}

function calculateEstimate() {
  const hours = Number(durationInput.value);
  const distance = Number(distanceInput.value);
  const machine = state.selectedEquipment;
  const hourly = machine.rate * hours;
  const mobilization = 900 + distance * 42;
  const operator = hours >= 8 ? 700 : 450;
  const platform = Math.round((hourly + mobilization + operator) * 0.06);
  const total = hourly + mobilization + operator + platform;

  durationValue.textContent = hours;
  distanceValue.textContent = distance;
  estimateTotal.textContent = formatCurrency(total);
  selectedRate.textContent = `${formatCurrency(machine.rate)}/hr`;

  estimateLines.innerHTML = `
    <dt>${machine.name}</dt>
    <dd>${formatCurrency(hourly)}</dd>
    <dt>Mobilization</dt>
    <dd>${formatCurrency(mobilization)}</dd>
    <dt>Operator support</dt>
    <dd>${formatCurrency(operator)}</dd>
    <dt>Platform fee</dt>
    <dd>${formatCurrency(platform)}</dd>
  `;

  return { total, hours, distance };
}

function updateActiveMachine() {
  const machine = state.selectedEquipment;
  activeImage.src = machine.image;
  activeImage.alt = machine.name;
  activeMachine.textContent = machine.name;
  activeOperator.textContent = `Operator: ${machine.operator}`;
  activeEta.textContent = `ETA ${machine.eta} min`;
}

function selectEquipment(id) {
  const next = equipment.find((item) => item.id === id);
  if (!next) return;
  state.selectedEquipment = next;
  renderEquipmentOptions();
  updateActiveMachine();
  calculateEstimate();
}

function createBooking(event) {
  event.preventDefault();

  const estimate = calculateEstimate();
  const city = document.querySelector("#city").value;
  const site = document.querySelector("#site-address").value.trim() || `${city} site`;
  const nextNumber = 2049 + state.history.length;

  state.history.unshift({
    id: `EF-${nextNumber}`,
    equipment: state.selectedEquipment.name,
    site,
    status: `${estimate.hours} hr requested`,
  });

  renderHistory();
  bookingForm.classList.add("submitted");
  window.setTimeout(() => bookingForm.classList.remove("submitted"), 500);
}

function bindEvents() {
  equipmentGrid.addEventListener("click", (event) => {
    const option = event.target.closest("[data-equipment]");
    if (option) selectEquipment(option.dataset.equipment);
  });

  durationInput.addEventListener("input", calculateEstimate);
  distanceInput.addEventListener("input", calculateEstimate);
  bookingForm.addEventListener("submit", createBooking);
  nearestButton.addEventListener("click", () => renderPartners(true));
  refreshFleet.addEventListener("click", () => renderPartners(false));

  document.querySelectorAll(".tab-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(".tab-button.active").classList.remove("active");
      button.classList.add("active");
      const target = button.dataset.view === "book" ? ".booking-panel" : button.dataset.view === "track" ? ".dispatch-panel" : ".fleet-panel";
      document.querySelector(target).scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

setDefaultDate();
renderEquipmentOptions();
renderFleetCards();
renderPartners();
renderHistory();
calculateEstimate();
updateActiveMachine();
bindEvents();
