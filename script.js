const steps = document.querySelectorAll(".step");
const stepItems = document.querySelectorAll(".step-item");
const nextBtn = document.getElementById("next-button");
const backBtn = document.getElementById("back-button");
const formNav = document.getElementById("form-nav");
const form = document.getElementById("multi-step-form");

const inputs = ["userName", "email", "phone"].map((name) =>
  form.querySelector(`input[name="${name}"]`)
);
const planCards = document.querySelectorAll(".plan_card");
const addonCards = document.querySelectorAll(".addon_card");
const billingSwitch = document.getElementById("billing-switch");
const plansWrap = document.querySelector(".plans");

const LAST_FORM_STEP = 4;
const THANK_YOU_STEP = 5;

const state = {
  step: 1,
  plan: null,
  yearly: false,
};

/* ---------- Helpers ---------- */
const priceText = (amount, yearly) => `$${amount}/${yearly ? "yr" : "mo"}`;

function showStep(step) {
  state.step = step;

  steps.forEach((section) => {
    section.classList.toggle("hidden", Number(section.dataset.step) !== step);
  });

  // The sidebar keeps step 4 highlighted on the thank-you screen
  const activeItem = Math.min(step, LAST_FORM_STEP);
  stepItems.forEach((item) => {
    item.classList.toggle("active", Number(item.dataset.step) === activeItem);
  });

  backBtn.classList.toggle("invisible", step === 1);
  nextBtn.textContent = step === LAST_FORM_STEP ? "Confirm" : "Next Step";
  nextBtn.classList.toggle("confirm", step === LAST_FORM_STEP);
  formNav.classList.toggle("hidden", step === THANK_YOU_STEP);

  if (step === LAST_FORM_STEP) renderSummary();
}

/* ---------- Step 1: validation ---------- */
function errorFor(input) {
  const v = input.validity;
  if (v.valueMissing) return "This field is required";
  if (v.typeMismatch) return "Enter a valid email address";
  if (v.patternMismatch) return "Enter a valid phone number";
  return "";
}

function validateInput(input) {
  const message = errorFor(input);
  document.getElementById(`${input.name}-error`).textContent = message;
  input.classList.toggle("invalid", message !== "");
  return message === "";
}

function validateStep1() {
  const results = inputs.map(validateInput);
  const firstInvalid = inputs.find((input) => !input.checkValidity());
  if (firstInvalid) {
    firstInvalid.reportValidity();
    return false;
  }
  return results.every(Boolean);
}

inputs.forEach((input) => {
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) validateInput(input);
  });
});

/* ---------- Step 2: plans + billing ---------- */
function selectPlan(card) {
  planCards.forEach((c) => c.classList.remove("selected"));
  card.classList.add("selected");
  state.plan = card;
  document.getElementById("plan-error").textContent = "";
}

planCards.forEach((card) => {
  card.addEventListener("click", () => selectPlan(card));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectPlan(card);
    }
  });
});

function updatePrices() {
  const yearly = state.yearly;
  planCards.forEach((card) => {
    const amount = yearly ? card.dataset.yearly : card.dataset.monthly;
    card.querySelector(".plan-price").textContent = priceText(amount, yearly);
  });
  addonCards.forEach((card) => {
    const amount = yearly ? card.dataset.yearly : card.dataset.monthly;
    card.querySelector(".addon-price").textContent = `+${priceText(amount, yearly)}`;
  });
  plansWrap.classList.toggle("yearly", yearly);
  document.getElementById("monthly-label").classList.toggle("active", !yearly);
  document.getElementById("yearly-label").classList.toggle("active", yearly);
}

billingSwitch.addEventListener("change", () => {
  state.yearly = billingSwitch.checked;
  updatePrices();
});

/* ---------- Step 3: add-ons ---------- */
addonCards.forEach((card) => {
  const checkbox = card.querySelector('input[type="checkbox"]');
  checkbox.addEventListener("change", () => {
    card.classList.toggle("checked", checkbox.checked);
  });
});

/* ---------- Step 4: summary ---------- */
function renderSummary() {
  const yearly = state.yearly;
  const plan = state.plan;
  const planAmount = Number(yearly ? plan.dataset.yearly : plan.dataset.monthly);

  document.getElementById("summary-plan-name").textContent =
    `${plan.dataset.plan} (${yearly ? "Yearly" : "Monthly"})`;
  document.getElementById("summary-plan-price").textContent = priceText(planAmount, yearly);

  const list = document.getElementById("summary-addons");
  list.innerHTML = "";
  let total = planAmount;

  addonCards.forEach((card) => {
    if (!card.querySelector("input").checked) return;
    const amount = Number(yearly ? card.dataset.yearly : card.dataset.monthly);
    total += amount;

    const li = document.createElement("li");
    const name = document.createElement("span");
    const price = document.createElement("span");
    name.textContent = card.dataset.addon;
    price.textContent = `+${priceText(amount, yearly)}`;
    li.append(name, price);
    list.appendChild(li);
  });

  document.getElementById("summary-total-label").textContent =
    `Total (per ${yearly ? "year" : "month"})`;
  document.getElementById("summary-total-price").textContent = `+${priceText(total, yearly)}`;
}

document.getElementById("change-plan").addEventListener("click", () => showStep(2));

/* ---------- Navigation ---------- */
nextBtn.addEventListener("click", () => {
  if (state.step === 1 && !validateStep1()) return;

  if (state.step === 2 && !state.plan) {
    document.getElementById("plan-error").textContent = "Please select a plan";
    return;
  }

  if (state.step <= LAST_FORM_STEP) showStep(state.step + 1);
});

backBtn.addEventListener("click", () => {
  if (state.step > 1) showStep(state.step - 1);
});

form.addEventListener("submit", (e) => e.preventDefault());

showStep(1);
updatePrices();
