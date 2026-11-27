const STORAGE_KEY = "rallypoint-plan-v1";

const goalData = {
  career: {
    title: "Find meaningful work",
    steps: [
      "Write down three strengths you want your next role to use.",
      "Explore veteran-friendly career and hiring resources.",
      "Choose one person or organization to contact this week."
    ]
  },
  education: {
    title: "Keep learning",
    steps: [
      "List the skills or subjects you want to explore.",
      "Review official education and training information.",
      "Make a note of questions to ask a school or VA representative."
    ]
  },
  business: {
    title: "Build a business",
    steps: [
      "Describe the problem your business idea would solve.",
      "Find a no-cost small-business support organization to contact.",
      "Write down one question about your first business milestone."
    ]
  },
  wellbeing: {
    title: "Find support",
    steps: [
      "Think about the kind of support that would be useful right now.",
      "Explore official VA care and community support starting points.",
      "Choose one trusted person or organization to reach out to."
    ]
  }
};

const resources = [
  {
    id: "va-care",
    title: "VA health care",
    category: "wellbeing",
    label: "CARE & SUPPORT",
    description: "Start at VA.gov to explore health care information and the next steps for applying.",
    url: "https://www.va.gov/health-care/"
  },
  {
    id: "veteran-crisis-line",
    title: "Veterans Crisis Line",
    category: "wellbeing",
    label: "IMMEDIATE SUPPORT",
    description: "Confidential crisis support is available to Veterans and those who care about them.",
    url: "https://www.veteranscrisisline.net/"
  },
  {
    id: "va-career",
    title: "Veteran employment resources",
    category: "career",
    label: "CAREER",
    description: "Explore federal hiring paths and guidance for Veterans on USAJOBS.",
    url: "https://www.usajobs.gov/Help/working-in-government/unique-hiring-paths/veterans/"
  },
  {
    id: "va-education",
    title: "GI Bill and education",
    category: "education",
    label: "EDUCATION",
    description: "Review official information about GI Bill programs and education benefits.",
    url: "https://www.va.gov/education/about-gi-bill-benefits/"
  },
  {
    id: "sba-vboc",
    title: "Veterans Business Outreach Centers",
    category: "business",
    label: "BUSINESS",
    description: "Find SBA-supported business training, counseling, and local outreach centers.",
    url: "https://www.sba.gov/local-assistance/resource-partners/veterans-business-outreach-centers-vboc"
  },
  {
    id: "va-records",
    title: "Request military records",
    category: "career",
    label: "RECORDS",
    description: "Learn how to request military service records through the National Archives.",
    url: "https://www.archives.gov/veterans/military-service-records"
  }
];

let state = loadState();
let activeFilter = "all";
let toastTimer;

const elements = {
  goalCards: [...document.querySelectorAll(".goal-card")],
  completedCount: document.querySelector("#completed-count"),
  totalCount: document.querySelector("#total-count"),
  progressCaption: document.querySelector("#progress-caption"),
  progressBar: document.querySelector("#progress-bar"),
  progressFill: document.querySelector("#progress-fill"),
  progressMessage: document.querySelector("#progress-message"),
  planTitle: document.querySelector("#plan-title"),
  planCount: document.querySelector("#plan-count"),
  emptyPlan: document.querySelector("#empty-plan"),
  checklist: document.querySelector("#checklist"),
  addStepForm: document.querySelector("#add-step-form"),
  newStep: document.querySelector("#new-step"),
  formMessage: document.querySelector("#form-message"),
  resourceSearch: document.querySelector("#resource-search"),
  resourceGrid: document.querySelector("#resource-grid"),
  noResults: document.querySelector("#no-results"),
  toast: document.querySelector("#toast")
};

export const App = {
  page: {
    getPublicCatalog() {
      return {
        goals: Object.entries(goalData).map(([id, goal]) => ({
          id,
          title: goal.title,
          steps: [...goal.steps]
        })),
        resources: resources.map((resource) => ({...resource}))
      };
    },
    addCustomStep(label) {
      if (typeof label !== "string") {
        return {ok: false, reason: "Enter a step as text.", field: "step"};
      }
      const cleanLabel = label.trim();
      if (!cleanLabel) {
        return {ok: false, reason: "Enter a step before adding it.", field: "step"};
      }
      if (cleanLabel.length > 100 || /[\u0000-\u001f\u007f]/.test(cleanLabel)) {
        return {ok: false, reason: "Keep the step to 100 characters and use one line of text.", field: "step"};
      }
      if (!state.goal) {
        return {ok: false, reason: "Choose a focus area before adding a step.", field: "step"};
      }
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.customSteps.push({id, label: cleanLabel});
      saveState();
      renderPlan();
      return {ok: true};
    }
  }
};

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createEmptyState();
    const parsed = JSON.parse(stored);
    const isValid = parsed && typeof parsed === "object"
      && (parsed.goal === null || Object.hasOwn(goalData, parsed.goal))
      && Array.isArray(parsed.completed)
      && Array.isArray(parsed.customSteps)
      && Array.isArray(parsed.savedResources);
    if (!isValid) throw new Error("Saved plan data has an unexpected format.");
    return {
      goal: parsed.goal,
      completed: parsed.completed.filter((id) => typeof id === "string"),
      customSteps: parsed.customSteps.filter((step) => step && typeof step.id === "string" && typeof step.label === "string"),
      savedResources: parsed.savedResources.filter((id) => resources.some((resource) => resource.id === id))
    };
  } catch (error) {
    window.setTimeout(() => showToast(`Your saved plan could not be loaded: ${error.message}`), 0);
    return createEmptyState();
  }
}

function createEmptyState() {
  return {
    goal: null,
    completed: [],
    customSteps: [],
    savedResources: []
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    elements.formMessage.textContent = "";
  } catch (error) {
    elements.formMessage.textContent = `Your browser could not save this change: ${error.message}`;
    showToast(`Your change is not saved: ${error.message}`);
  }
}

function getSteps() {
  if (!state.goal) return [];
  const starter = goalData[state.goal].steps.map((label, index) => ({
    id: `${state.goal}-${index + 1}`,
    label
  }));
  return [...starter, ...state.customSteps];
}

function renderPlan() {
  const selectedGoal = state.goal ? goalData[state.goal] : null;
  const steps = getSteps();
  const completedCount = steps.filter((step) => state.completed.includes(step.id)).length;
  const progress = steps.length ? Math.round((completedCount / steps.length) * 100) : 0;

  elements.goalCards.forEach((card) => {
    card.setAttribute("aria-pressed", String(card.dataset.goal === state.goal));
  });
  elements.planTitle.textContent = selectedGoal ? selectedGoal.title : "Choose a focus to get started";
  elements.planCount.textContent = `${steps.length} ${steps.length === 1 ? "STEP" : "STEPS"}`;
  elements.emptyPlan.hidden = steps.length > 0;
  elements.addStepForm.hidden = !selectedGoal;
  elements.completedCount.textContent = String(completedCount);
  elements.totalCount.textContent = steps.length ? String(steps.length) : "—";
  elements.progressCaption.textContent = steps.length ? "steps completed" : "no plan yet";
  elements.progressBar.setAttribute("aria-valuemax", String(steps.length || 1));
  elements.progressBar.setAttribute("aria-valuenow", String(completedCount));
  elements.progressBar.setAttribute("aria-valuetext", steps.length ? `${completedCount} of ${steps.length} steps completed` : "Choose a focus to begin your plan");
  elements.progressFill.style.width = `${progress}%`;
  elements.progressMessage.textContent = steps.length
    ? (completedCount === steps.length ? "You did it. Take a moment to recognize your progress." : "Small steps count. Start wherever you are.")
    : "Choose a focus to begin your plan.";

  elements.checklist.replaceChildren(...steps.map((step) => {
    const item = document.createElement("li");
    const isDone = state.completed.includes(step.id);
    item.className = `step-item${isDone ? " is-done" : ""}`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "step-toggle";
    toggle.setAttribute("aria-pressed", String(isDone));
    toggle.setAttribute("aria-label", `${isDone ? "Mark incomplete" : "Mark complete"}: ${step.label}`);
    toggle.textContent = isDone ? "✓" : "";
    toggle.addEventListener("click", () => toggleStep(step.id));

    const label = document.createElement("span");
    label.className = "step-label";
    label.textContent = step.label;
    item.append(toggle, label);

    if (state.customSteps.some((customStep) => customStep.id === step.id)) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-step";
      remove.setAttribute("aria-label", `Remove step: ${step.label}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => removeStep(step.id));
      item.append(remove);
    }
    return item;
  }));
}

function toggleStep(id) {
  state.completed = state.completed.includes(id)
    ? state.completed.filter((completedId) => completedId !== id)
    : [...state.completed, id];
  saveState();
  renderPlan();
}

function removeStep(id) {
  state.customSteps = state.customSteps.filter((step) => step.id !== id);
  state.completed = state.completed.filter((completedId) => completedId !== id);
  saveState();
  renderPlan();
}

function renderResources() {
  const query = elements.resourceSearch.value.trim().toLowerCase();
  const filtered = resources.filter((resource) => {
    const matchesFilter = activeFilter === "all" || resource.category === activeFilter;
    const matchesQuery = !query || `${resource.title} ${resource.description} ${resource.label}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  elements.resourceGrid.replaceChildren(...filtered.map((resource) => {
    const card = document.createElement("article");
    card.className = "resource-card";

    const top = document.createElement("div");
    top.className = "resource-card-top";
    const category = document.createElement("span");
    category.className = "resource-category";
    category.textContent = resource.label;

    const saveButton = document.createElement("button");
    const isSaved = state.savedResources.includes(resource.id);
    saveButton.type = "button";
    saveButton.className = "save-resource";
    saveButton.setAttribute("aria-pressed", String(isSaved));
    saveButton.setAttribute("aria-label", `${isSaved ? "Remove saved" : "Save"} ${resource.title}`);
    saveButton.textContent = isSaved ? "♥" : "♡";
    saveButton.addEventListener("click", () => toggleSavedResource(resource.id));
    top.append(category, saveButton);

    const title = document.createElement("h3");
    title.textContent = resource.title;
    const description = document.createElement("p");
    description.textContent = resource.description;
    const link = document.createElement("a");
    link.className = "resource-link";
    link.href = resource.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Visit official resource ↗";
    card.append(top, title, description, link);
    return card;
  }));
  elements.noResults.hidden = filtered.length > 0;
}

function toggleSavedResource(id) {
  state.savedResources = state.savedResources.includes(id)
    ? state.savedResources.filter((savedId) => savedId !== id)
    : [...state.savedResources, id];
  saveState();
  renderResources();
  const resource = resources.find((item) => item.id === id);
  showToast(state.savedResources.includes(id) ? `${resource.title} saved on this device.` : `${resource.title} removed from saved resources.`);
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3600);
}

elements.goalCards.forEach((card) => {
  card.addEventListener("click", () => {
    const nextGoal = card.dataset.goal;
    if (nextGoal !== state.goal) {
      state = createEmptyState();
      state.goal = nextGoal;
      saveState();
      renderPlan();
    }
  });
});

elements.addStepForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = App.page.addCustomStep(elements.newStep.value);
  if (!result.ok) {
    elements.formMessage.textContent = result.reason;
    elements.newStep.focus();
    return;
  }
  elements.newStep.value = "";
  elements.newStep.focus();
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.classList.toggle("is-active", active);
      filterButton.setAttribute("aria-pressed", String(active));
    });
    renderResources();
  });
});

elements.resourceSearch.addEventListener("input", renderResources);
document.querySelector("#print-plan").addEventListener("click", () => window.print());

renderPlan();
renderResources();
