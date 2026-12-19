const STORAGE_KEY = "hyeonoo_plan_v1";

const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

const DEFAULT_DATA = {
  habits: [
    { id: "d1", type: "daily", name: "운동하기", history: [] },
    { id: "d2", type: "daily", name: "코딩 공부", history: [] },
    { id: "d3", type: "daily", name: "자격증 공부", history: [] },
    { id: "d4", type: "daily", name: "독서 15분", history: [] },
    { id: "d5", type: "daily", name: "물 2L 마시기", history: [] },
    { id: "w1", type: "weekly", name: "이번 주 공부 내용 복습하기", history: [] },
    { id: "w2", type: "weekly", name: "영화 1편 감상하기", history: [] },
    { id: "w3", type: "weekly", name: "다음 주 목표 정리하기", history: [] }
  ]
};

let state = loadState();
let selectedType = "daily";

// DOM 요소
const todayLabel = document.getElementById("todayLabel");
const weekRangeLabel = document.getElementById("weekRangeLabel");

const dailyCountBadge = document.getElementById("dailyCountBadge");
const dailyRateText = document.getElementById("dailyRateText");
const dailyHintText = document.getElementById("dailyHintText");
const dailyProgressTrack = document.getElementById("dailyProgressTrack");
const dailyProgressFill = document.getElementById("dailyProgressFill");

const weeklyCountBadge = document.getElementById("weeklyCountBadge");
const weeklyRateText = document.getElementById("weeklyRateText");
const weeklyHintText = document.getElementById("weeklyHintText");
const weeklyProgressTrack = document.getElementById("weeklyProgressTrack");
const weeklyProgressFill = document.getElementById("weeklyProgressFill");

const addHabitForm = document.getElementById("addHabitForm");
const typeDailyBtn = document.getElementById("typeDailyBtn");
const typeWeeklyBtn = document.getElementById("typeWeeklyBtn");
const habitInput = document.getElementById("habitInput");

const dailyHabitList = document.getElementById("dailyHabitList");
const weeklyHabitList = document.getElementById("weeklyHabitList");
const dailyEmptyState = document.getElementById("dailyEmptyState");
const weeklyEmptyState = document.getElementById("weeklyEmptyState");
const historyGrid = document.getElementById("historyGrid");

// 날짜 유틸리티 (로컬 시간대 기준)
function pad2(num) {
  return String(num).padStart(2, "0");
}

function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function getMondayOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0(일) ~ 6(토)
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function getWeekKey(date) {
  return toDateKey(getMondayOfWeek(date));
}

function shiftDate(date, days) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatHeaderDates(now) {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekday = WEEKDAY_NAMES[now.getDay()];
  todayLabel.textContent = `${now.getFullYear()}년 ${month}월 ${day}일 (${weekday})`;

  const monday = getMondayOfWeek(now);
  const sunday = shiftDate(monday, 6);
  const rangeText = `${monday.getMonth() + 1}.${pad2(monday.getDate())} ~ ${sunday.getMonth() + 1}.${pad2(sunday.getDate())}`;
  weekRangeLabel.textContent = `이번 주 · ${rangeText}`;
}

// 저장 및 불러오기
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(DEFAULT_DATA);
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.habits)) {
      return structuredClone(DEFAULT_DATA);
    }
    return parsed;
  } catch (error) {
    return structuredClone(DEFAULT_DATA);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // 저장 공간 제한 등 예외 상황 무시
  }
}

// 연속 달성(스트릭) 계산
function calculateDailyStreak(history, now) {
  const set = new Set(history);
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!set.has(toDateKey(cursor))) {
    cursor = shiftDate(cursor, -1);
  }

  let streak = 0;
  while (set.has(toDateKey(cursor))) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

function calculateWeeklyStreak(history, now) {
  const set = new Set(history);
  let cursor = getMondayOfWeek(now);

  if (!set.has(toDateKey(cursor))) {
    cursor = shiftDate(cursor, -7);
  }

  let streak = 0;
  while (set.has(toDateKey(cursor))) {
    streak += 1;
    cursor = shiftDate(cursor, -7);
  }
  return streak;
}

// 습관 체크 토글
function toggleHabit(id) {
  const now = new Date();
  const habit = state.habits.find((item) => item.id === id);
  if (!habit) return;

  const key = habit.type === "daily" ? toDateKey(now) : getWeekKey(now);
  const idx = habit.history.indexOf(key);

  if (idx >= 0) {
    habit.history.splice(idx, 1);
  } else {
    habit.history.push(key);
  }

  saveState();
  render();
}

// 습관 삭제
function deleteHabit(id) {
  state.habits = state.habits.filter((item) => item.id !== id);
  saveState();
  render();
}

// 습관 추가
function addHabit(name, type) {
  const trimmed = name.trim();
  if (!trimmed) return;

  state.habits.push({
    id: `${type[0]}_${Date.now()}`,
    type,
    name: trimmed,
    history: []
  });

  saveState();
  render();
}

// 리스트 아이템 생성
function createHabitElement(habit, now) {
  const isDaily = habit.type === "daily";
  const activeKey = isDaily ? toDateKey(now) : getWeekKey(now);
  const isDone = habit.history.includes(activeKey);
  const streak = isDaily
    ? calculateDailyStreak(habit.history, now)
    : calculateWeeklyStreak(habit.history, now);

  const li = document.createElement("li");
  li.className = `habit-item ${isDaily ? "is-daily" : "is-weekly"}${isDone ? " is-done" : ""}`;

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "habit-check-btn";
  checkBtn.setAttribute("aria-pressed", String(isDone));
  checkBtn.addEventListener("click", () => toggleHabit(habit.id));

  const box = document.createElement("span");
  box.className = "check-box";
  box.textContent = isDone ? "✓" : "";

  const nameSpan = document.createElement("span");
  nameSpan.className = "habit-name";
  nameSpan.textContent = habit.name;

  checkBtn.appendChild(box);
  checkBtn.appendChild(nameSpan);

  const actions = document.createElement("div");
  actions.className = "habit-actions";

  const streakBadge = document.createElement("span");
  streakBadge.className = `streak-badge${streak > 0 ? " has-streak" : ""}`;
  streakBadge.textContent = isDaily ? `${streak}일 연속` : `${streak}주 연속`;

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "delete-btn";
  delBtn.setAttribute("aria-label", `${habit.name} 삭제`);
  delBtn.textContent = "×";
  delBtn.addEventListener("click", () => deleteHabit(habit.id));

  actions.appendChild(streakBadge);
  actions.appendChild(delBtn);

  li.appendChild(checkBtn);
  li.appendChild(actions);
  return li;
}

function getHintMessage(rate, total, isDaily) {
  if (total === 0) {
    return isDaily ? "일일 습관을 추가해 시작해 보세요." : "주간 습관을 추가해 시작해 보세요.";
  }
  if (rate === 100) {
    return isDaily ? "오늘의 일일 습관을 모두 해냈어요!" : "이번 주 목표를 완벽하게 달성했어요!";
  }
  if (rate >= 50) {
    return "절반 이상 완료! 이 흐름 그대로 가요.";
  }
  if (rate > 0) {
    return "좋은 시작이에요! 하나씩 더 채워볼까요?";
  }
  return isDaily ? "오늘의 첫 습관을 체크해 보세요!" : "이번 주 목표를 하나씩 채워가요!";
}

// 최근 7일 보드 렌더링
function renderHistoryBoard(dailyHabits, now) {
  historyGrid.innerHTML = "";
  const total = dailyHabits.length;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const targetDate = shiftDate(now, -offset);
    const key = toDateKey(targetDate);
    const doneCount = dailyHabits.filter((h) => h.history.includes(key)).length;
    const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    const card = document.createElement("div");
    card.className = `history-day${offset === 0 ? " is-today" : ""}`;

    const weekday = document.createElement("span");
    weekday.className = "history-weekday";
    weekday.textContent = offset === 0 ? "오늘" : WEEKDAY_NAMES[targetDate.getDay()];

    const dateText = document.createElement("span");
    dateText.className = "history-date";
    dateText.textContent = `${targetDate.getMonth() + 1}/${targetDate.getDate()}`;

    const barWrap = document.createElement("div");
    barWrap.className = "history-bar-wrap";

    const barFill = document.createElement("div");
    barFill.className = `history-bar-fill${percent === 100 && total > 0 ? " is-perfect" : ""}`;
    barFill.style.height = `${percent}%`;
    barWrap.appendChild(barFill);

    const percentText = document.createElement("span");
    percentText.className = "history-percent";
    percentText.textContent = `${percent}%`;

    card.appendChild(weekday);
    card.appendChild(dateText);
    card.appendChild(barWrap);
    card.appendChild(percentText);
    historyGrid.appendChild(card);
  }
}

// 전체 렌더링
function render() {
  const now = new Date();
  formatHeaderDates(now);

  const todayKey = toDateKey(now);
  const weekKey = getWeekKey(now);

  const dailyHabits = state.habits.filter((h) => h.type === "daily");
  const weeklyHabits = state.habits.filter((h) => h.type === "weekly");

  // 일일 요약
  const dailyDone = dailyHabits.filter((h) => h.history.includes(todayKey)).length;
  const dailyRate = dailyHabits.length > 0 ? Math.round((dailyDone / dailyHabits.length) * 100) : 0;
  dailyCountBadge.textContent = `${dailyDone} / ${dailyHabits.length}`;
  dailyRateText.textContent = `${dailyRate}%`;
  dailyHintText.textContent = getHintMessage(dailyRate, dailyHabits.length, true);
  dailyProgressFill.style.width = `${dailyRate}%`;
  dailyProgressTrack.setAttribute("aria-valuenow", String(dailyRate));

  // 주간 요약
  const weeklyDone = weeklyHabits.filter((h) => h.history.includes(weekKey)).length;
  const weeklyRate = weeklyHabits.length > 0 ? Math.round((weeklyDone / weeklyHabits.length) * 100) : 0;
  weeklyCountBadge.textContent = `${weeklyDone} / ${weeklyHabits.length}`;
  weeklyRateText.textContent = `${weeklyRate}%`;
  weeklyHintText.textContent = getHintMessage(weeklyRate, weeklyHabits.length, false);
  weeklyProgressFill.style.width = `${weeklyRate}%`;
  weeklyProgressTrack.setAttribute("aria-valuenow", String(weeklyRate));

  // 리스트 렌더링
  dailyHabitList.innerHTML = "";
  dailyHabits.forEach((habit) => {
    dailyHabitList.appendChild(createHabitElement(habit, now));
  });
  dailyEmptyState.classList.toggle("hidden", dailyHabits.length > 0);

  weeklyHabitList.innerHTML = "";
  weeklyHabits.forEach((habit) => {
    weeklyHabitList.appendChild(createHabitElement(habit, now));
  });
  weeklyEmptyState.classList.toggle("hidden", weeklyHabits.length > 0);

  // 7일 기록 보드
  renderHistoryBoard(dailyHabits, now);
}

// 이벤트 연결
typeDailyBtn.addEventListener("click", () => {
  selectedType = "daily";
  typeDailyBtn.classList.add("is-active");
  typeWeeklyBtn.classList.remove("is-active");
  habitInput.placeholder = "새 일일 습관을 입력하세요 (예: 스트레칭 10분)";
});

typeWeeklyBtn.addEventListener("click", () => {
  selectedType = "weekly";
  typeWeeklyBtn.classList.add("is-active");
  typeDailyBtn.classList.remove("is-active");
  habitInput.placeholder = "새 주간 습관을 입력하세요 (예: 주말 대청소, 주간 회고)";
});

addHabitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addHabit(habitInput.value, selectedType);
  habitInput.value = "";
  habitInput.focus();
});

render();
