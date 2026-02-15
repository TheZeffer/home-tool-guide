(function () {
  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
  }

  // Height label
  const heightRange = document.getElementById("heightFt");
  const heightLabel = document.getElementById("heightLabel");
  if (heightRange && heightLabel) {
    heightLabel.textContent = heightRange.value;
    heightRange.addEventListener("input", () => (heightLabel.textContent = heightRange.value));
  }

  // Modals
  document.querySelectorAll("[data-modal]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const id = a.getAttribute("data-modal");
      const modal = document.getElementById(id);
      if (modal) modal.classList.remove("hidden");
    });
  });
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m || e.target.hasAttribute("data-close")) m.classList.add("hidden");
    });
  });

  // Calculator
  const form = document.getElementById("diyForm");
  if (!form) return;

  const el = (id) => document.getElementById(id);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const project = el("projectType").value;
    const L = Number(el("lengthFt").value);
    const W = Number(el("widthFt").value);
    const H = Number(el("heightFt").value);
    const experience = el("experience").value;
    const budget = el("budget").value;

    if (!project) return alert("Select a project category.");
    if (!(L > 0 && W > 0 && H > 0)) return alert("Enter valid dimensions.");

    const area = L * W;
    const perimeter = 2 * (L + W);
    const wallArea = perimeter * H;

    const report = buildReport({ project, area, perimeter, wallArea, experience, budget });
    render(report);
  });

  function buildReport({ project, area, perimeter, wallArea, experience, budget }) {
    const waste = {
      flooring: 1.10,
      trim: 1.12,
      drywall: 1.10,
      decking: 1.15,
      painting: 1.00,
    };

    const out = {
      title: projectLabel(project),
      specs: [],
      materials: [],
      tools: [],
      recommendation: "",
    };

    out.specs.push(`Floor area: <strong>${area.toFixed(1)}</strong> sq ft`);
    out.specs.push(`Perimeter: <strong>${perimeter.toFixed(1)}</strong> ft`);
    out.specs.push(`Wall area (perimeter × height): <strong>${wallArea.toFixed(1)}</strong> sq ft`);

    if (project === "flooring") {
      const floorNeeded = area * waste.flooring;
      out.materials.push(`Flooring: <strong>${Math.ceil(floorNeeded)}</strong> sq ft (includes 10% waste)`);
      out.materials.push(`Underlayment: <strong>${Math.ceil(area)}</strong> sq ft`);
      out.materials.push(`Transitions: <strong>${Math.max(1, Math.ceil(perimeter / 30))}</strong> pcs (rule-of-thumb)`);
      out.tools = kitFor(project, experience, budget);
      out.recommendation = "Use a tapping block + pull bar and maintain a 1/4\" expansion gap at all walls.";
    }

    if (project === "painting") {
      // 350 sq ft / gal / coat, 2 coats default
      const gallons = (wallArea / 350) * 2;
      out.materials.push(`Paint: <strong>${Math.max(1, Math.ceil(gallons))}</strong> gal (2 coats @ 350 sq ft/gal/coat)`);
      out.materials.push(`Primer (if needed): <strong>${Math.max(1, Math.ceil(wallArea / 400))}</strong> gal`);
      out.materials.push(`Tape: 2–3 rolls • Drop cloths: 1–2 • Roller covers: 4–6`);
      out.tools = kitFor(project, experience, budget);
      out.recommendation = "Cut in first, then roll; keep a wet edge to avoid lap marks.";
    }

    if (project === "trim") {
      const base = perimeter * waste.trim;
      out.materials.push(`Baseboard: <strong>${Math.ceil(base)}</strong> linear ft (includes waste)`);
      out.materials.push(`Caulk: 2–3 tubes • Filler: 1 tub • Finish nails: 1 box`);
      out.tools = kitFor(project, experience, budget);
      out.recommendation = "Coped inside corners hide out-of-square walls better than miters.";
    }

    if (project === "drywall") {
      const sheets = Math.ceil((wallArea * waste.drywall) / 32);
      out.materials.push(`Drywall 4×8 sheets: <strong>${sheets}</strong> (includes waste)`);
      out.materials.push(`Joint compound: 1–2 buckets • Tape: 1–2 rolls • Screws: 1 box`);
      out.tools = kitFor(project, experience, budget);
      out.recommendation = "Plan for 3 coats of mud and full dry time; feather seams 8–12 inches.";
    }

    if (project === "decking") {
      const deckSq = area;
      // rough: 5.5" coverage board => ~1.375 sq ft per linear ft; assume 16' boards
      const neededSq = deckSq * waste.decking;
      const linearFtBoards = neededSq / (5.5 / 12); // sq ft / (ft width)
      const boards16 = Math.ceil(linearFtBoards / 16);
      out.materials.push(`Deck boards (16 ft): <strong>${boards16}</strong> (rough estimate + 15% waste)`);
      out.materials.push(`Deck screws: 5–10 lbs depending on joist spacing`);
      out.materials.push(`Footings/railings depend on local code and layout`);
      out.tools = kitFor(project, experience, budget);
      out.recommendation = "Check local permit rules; maintain consistent joist spacing and corrosion-rated fasteners.";
    }

    out.materials.push(`<span class="text-gray-600">Budget profile:</span> <strong>${budgetLabel(budget)}</strong>`);
    return out;
  }

  function kitFor(project, experience, budget) {
    // Simple rule-based kit; tailor by project + experience + budget
    const base = [
      "Safety glasses + hearing protection",
      "Tape measure + pencil + speed square",
      "Level (24\"+)",
    ];

    const byProject = {
      flooring: ["Miter saw or circular saw", "Tapping block + pull bar", "Spacers", "Knee pads"],
      painting: ["Roller + extension pole", "Angled sash brush (2–2.5\")", "Drop cloths + tape"],
      trim: ["Compound miter saw", "Finish nailer (or hammer + nail set)", "Coping saw", "Caulk gun"],
      drywall: ["Drywall knife + T-square", "Drill/screw gun", "Taping knives (6/10/12\")", "Sanding pole"],
      decking: ["Circular saw", "Impact driver", "Chalk line", "Post/footing tools (as needed)"],
    };

    const addPro = experience === "advanced"
      ? ["Laser level", "Moisture meter (wood projects)", "Stud finder + inspection mirror"]
      : experience === "intermediate"
      ? ["Stud finder", "Basic laser measure"]
      : ["Stud finder (entry-level)"];

    const budgetAdj = budget === "premium"
      ? ["Pro-grade blades/bits + extra batteries", "Shop vac + dust control attachments"]
      : budget === "budget"
      ? ["Buy core tools; rent specialty tools if needed"]
      : ["Mid-grade blades/bits"];

    return [...base, ...(byProject[project] || []), ...addPro, ...budgetAdj];
  }

  function render(report) {
    const results = document.getElementById("results");
    const body = document.getElementById("resultBody");
    const list = document.getElementById("hardwareList");

    body.innerHTML = `
      <div class="space-y-3">
        <p class="text-xs font-black uppercase tracking-widest text-gray-600">Project</p>
        <p class="text-lg font-black uppercase">${report.title}</p>

        <p class="text-xs font-black uppercase tracking-widest text-gray-600 mt-4">Specs</p>
        <ul class="list-disc list-inside text-sm space-y-1">
          ${report.specs.map((x) => `<li>${x}</li>`).join("")}
        </ul>

        <p class="text-xs font-black uppercase tracking-widest text-gray-600 mt-4">Materials</p>
        <ul class="list-disc list-inside text-sm space-y-1">
          ${report.materials.map((x) => `<li>${x}</li>`).join("")}
        </ul>

        <div class="mt-4 p-4 bg-white border border-gray-200">
          <p class="text-xs font-black uppercase tracking-widest text-gray-600">Recommendation</p>
          <p class="text-sm mt-2">${report.recommendation}</p>
        </div>
      </div>
    `;

    list.innerHTML = report.tools
      .map((t) => `<div class="bg-white border border-gray-200 px-3 py-2 text-xs font-bold uppercase tracking-tighter">${t}</div>`)
      .join("");

    results.classList.remove("hidden");
    results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function projectLabel(p) {
    const map = {
      flooring: "Flooring Installation",
      painting: "Interior Painting",
      trim: "Trim & Molding",
      drywall: "Drywall Installation",
      decking: "Deck Building",
    };
    return map[p] || p;
  }

  function budgetLabel(b) {
    return b === "budget" ? "Budget ($)" : b === "premium" ? "Premium ($$$)" : "Mid ($$)";
  }
})();