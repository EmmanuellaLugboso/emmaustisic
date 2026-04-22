const dailyItems = [
  { id: 'water', label: 'drink water', note: '2L+ if possible' },
  { id: 'protein', label: 'hit protein', note: '80–100g target' },
  { id: 'steps', label: '10k steps', note: 'walk counts, obviously' },
  { id: 'workout', label: 'do the plan', note: 'glutes, upper, or cardio day' },
  { id: 'sleep', label: 'sleep 7h+', note: 'your body builds while you rest' }
];

const weeklySchedule = [
  { day: 'Monday', title: 'Glutes (heavy)', tasks: 'Hip thrust, squat, RDL, leg press, incline walk' },
  { day: 'Tuesday', title: 'Upper body', tasks: 'Lat pulldown, row, shoulder press, arms, incline walk' },
  { day: 'Wednesday', title: 'Rest / active', tasks: '10k steps and stretch' },
  { day: 'Thursday', title: 'Glutes (volume)', tasks: 'Hip thrust, RDL, step-ups, leg press, finisher' },
  { day: 'Friday', title: 'Cardio + core', tasks: 'Incline walk 30–40 min, planks, leg raises' },
  { day: 'Saturday', title: 'Active day', tasks: '10k steps and do something that feels vaguely athletic' },
  { day: 'Sunday', title: 'Rest', tasks: 'Reset food, photos, sleep, calm down' }
];

const weekFocus = [
  ['Reset and build habits', ['learn form', 'walk more', 'ditch the chaos']],
  ['Lock the routine', ['heavier hip thrusts', 'protein daily', 'water first']],
  ['Fat loss + glute activation', ['waist starts tightening', 'strength nudges up', 'photos matter']],
  ['Keep progressive overload going', ['add weight or reps', 'do not panic if scale stalls', 'glutes keep cooking']],
  ['Shape and tighten', ['clean reps', 'stay consistent', 'clothes should fit better']],
  ['Finish strong', ['compare photos', 'keep the routine', 'don’t sabotage the final week']]
];

const storageKeys = {
  daily: 'gluteGlowDaily',
  startDate: 'gluteGlowStartDate',
  checkIn: 'gluteGlowCheckIn'
};

function setupTabs() {
  const buttons = document.querySelectorAll('.nav-btn');
  const pages = document.querySelectorAll('.tab-page');
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.target;
      buttons.forEach((b) => b.classList.toggle('active', b === button));
      pages.forEach((page) => page.classList.toggle('active', page.dataset.page === target));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function loadDailyState() {
  try {
    return JSON.parse(localStorage.getItem(storageKeys.daily)) || {};
  } catch {
    return {};
  }
}

function saveDailyState(state) {
  localStorage.setItem(storageKeys.daily, JSON.stringify(state));
}

function renderDailyChecklist() {
  const wrap = document.getElementById('dailyChecklist');
  const state = loadDailyState();
  wrap.innerHTML = '';

  dailyItems.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'check-item';
    if (state[item.id]) row.classList.add('done');

    const toggle = document.createElement('button');
    toggle.setAttribute('aria-label', `Toggle ${item.label}`);
    toggle.addEventListener('click', () => {
      state[item.id] = !state[item.id];
      saveDailyState(state);
      renderDailyChecklist();
    });

    const textWrap = document.createElement('span');
    textWrap.innerHTML = `<strong>${item.label}</strong><br><small>${item.note}</small>`;

    row.appendChild(toggle);
    row.appendChild(textWrap);
    wrap.appendChild(row);
  });

  const done = dailyItems.filter((item) => state[item.id]).length;
  document.getElementById('dailyProgressText').textContent = `${done} / ${dailyItems.length} done`;
  document.getElementById('dailyProgressFill').style.width = `${(done / dailyItems.length) * 100}%`;
}

function getSavedStartDate() {
  const stored = localStorage.getItem(storageKeys.startDate);
  if (stored) return stored;
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  localStorage.setItem(storageKeys.startDate, iso);
  return iso;
}

function formatPretty(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function renderTimeline() {
  const startInput = document.getElementById('startDateInput');
  const startDateValue = getSavedStartDate();
  startInput.value = startDateValue;

  const startDate = new Date(`${startDateValue}T12:00:00`);
  const goalDate = addDays(startDate, 41);
  document.getElementById('goalDateText').textContent = goalDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

  const grid = document.getElementById('timelineGrid');
  grid.innerHTML = '';
  const now = new Date();

  weekFocus.forEach(([title, bullets], index) => {
    const weekStart = addDays(startDate, index * 7);
    const weekEnd = addDays(weekStart, 6);
    const card = document.createElement('article');
    card.className = 'timeline-item';
    if (now >= weekStart && now <= addDays(weekEnd, 1)) card.classList.add('current');
    card.innerHTML = `
      <div class="week">Week ${index + 1} · ${title}</div>
      <div class="date">${formatPretty(weekStart)} — ${formatPretty(weekEnd)}</div>
      <ul>${bullets.map((item) => `<li>${item}</li>`).join('')}</ul>
    `;
    grid.appendChild(card);
  });
}

function renderSchedule() {
  const grid = document.getElementById('scheduleGrid');
  grid.innerHTML = '';
  weeklySchedule.forEach((entry, index) => {
    const card = document.createElement('div');
    card.className = 'schedule-card';
    card.innerHTML = `<strong>${entry.day}</strong><p>${entry.title}</p><small>${entry.tasks}</small>`;
    grid.appendChild(card);
  });

  const dayIndex = new Date().getDay();
  const map = { 0: 6, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
  const todayEntry = weeklySchedule[map[dayIndex]];
  document.getElementById('todayWorkoutTitle').textContent = todayEntry.title;
  document.getElementById('todayWorkoutText').textContent = todayEntry.tasks;
  document.getElementById('todayPills').innerHTML = todayEntry.tasks
    .split(',')
    .slice(0, 3)
    .map((task) => `<span>${task.trim()}</span>`)
    .join('');
}

function setupStartDate() {
  const input = document.getElementById('startDateInput');
  input.addEventListener('change', () => {
    localStorage.setItem(storageKeys.startDate, input.value);
    renderTimeline();
  });
}

function loadCheckIn() {
  try {
    return JSON.parse(localStorage.getItem(storageKeys.checkIn)) || {};
  } catch {
    return {};
  }
}

function saveCheckIn() {
  const payload = {
    weight: document.getElementById('weightInput').value,
    waist: document.getElementById('waistInput').value,
    hips: document.getElementById('hipsInput').value,
    mood: document.getElementById('moodInput').value,
    savedAt: new Date().toLocaleString()
  };
  localStorage.setItem(storageKeys.checkIn, JSON.stringify(payload));
  document.getElementById('saveNote').textContent = `Saved ${payload.savedAt}`;
}

function hydrateCheckIn() {
  const saved = loadCheckIn();
  if (!saved) return;
  document.getElementById('weightInput').value = saved.weight || '';
  document.getElementById('waistInput').value = saved.waist || '';
  document.getElementById('hipsInput').value = saved.hips || '';
  document.getElementById('moodInput').value = saved.mood || '';
  if (saved.savedAt) document.getElementById('saveNote').textContent = `Saved ${saved.savedAt}`;
}

function setupActions() {
  document.getElementById('resetDailyBtn').addEventListener('click', () => {
    localStorage.removeItem(storageKeys.daily);
    renderDailyChecklist();
  });
  document.getElementById('saveCheckInBtn').addEventListener('click', saveCheckIn);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }
}

setupTabs();
renderDailyChecklist();
renderTimeline();
renderSchedule();
setupStartDate();
hydrateCheckIn();
setupActions();
registerServiceWorker();
