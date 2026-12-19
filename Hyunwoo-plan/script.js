const SUPABASE_URL = "https://cfupsbzboqrzpdtdwsbj.supabase.co";
const SUPABASE_KEY = "sb_publishable_SaBJAKsb0W2MxSuDilcTWQ__C1ITIIt";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

const DEFAULT_HABITS = [
  { id: "d1", type: "daily", name: "운동하기", history: [] },
  { id: "d2", type: "daily", name: "코딩 공부", history: [] },
  { id: "d3", type: "daily", name: "자격증 공부", history: [] },
  { id: "d4", type: "daily", name: "독서 15분", history: [] },
  { id: "d5", type: "daily", name: "물 2L 마시기", history: [] },
  { id: "w1", type: "weekly", name: "이번 주 공부 내용 복습하기", history: [] },
  { id: "w2", type: "weekly", name: "영화 1편 감상하기", history: [] },
  { id: "w3", type: "weekly", name: "다음 주 목표 정리하기", history: [] }
];

let state = { habits: structuredClone(DEFAULT_HABITS) };
let currentUser = null;
let selectedType = "daily";

// DOM 요소
const todayLabel = document.getElementById("todayLabel");
const weekRangeLabel = document.getElementById("weekRangeLabel");
const modeBadge = document.getElementById("modeBadge");
const openLoginBtn = document.getElementById("openLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const readonlyBanner = document.getElementById("readonlyBanner");
const addCard = document.getElementById("addCard");
const syncStatusText = document.getElementById("syncStatusText");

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

// 로그인 모달 요소
const loginModal = document.getElementById("loginModal");
const closeLoginBtn = document.getElementById("closeLoginBtn");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");

// 날짜 유틸리티 (로컬 시간대 기준)
function pad2(num) {
  return String(num).padStart(2, "0");
}

function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function getMondayOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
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

function isAdminMode() {
  return Boolean(currentUser);
}

function updateModeUI() {
  const admin = isAdminMode();
  document.body.classList.toggle("is-readonly", !admin);
  modeBadge.textContent = admin ? "관리자 편집 모드" : "읽기 전용";
  modeBadge.classList.toggle("is-admin", admin);
  openLoginBtn.classList.toggle("hidden", admin);
  logoutBtn.classList.toggle("hidden", !admin);
  readonlyBanner.classList.toggle("hidden", admin);
  addCard.classList.toggle("hidden", !admin);
}

// 클라우드 데이터 불러오기
async function loadFromCloud() {
  syncStatusText.textContent = "혀누플 · 클라우드에서 최신 기록 불러오는 중...";

  try {
    if (currentUser) {
      const { data, error } = await supabaseClient
        .from("habit_states")
        .select("habits, updated_at")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (data && Array.isArray(data.habits)) {
        state.habits = data.habits;
        syncStatusText.textContent = "혀누플 · 클라우드 실시간 동기화 연결됨";
      } else {
        // 최초 로그인 시 기본 습관을 클라우드에 첫 저장
        state.habits = structuredClone(DEFAULT_HABITS);
        await saveToCloud();
      }
    } else {
      // 방문자 읽기 전용: 가장 최근 업데이트된 관리자 기록 조회
      const { data, error } = await supabaseClient
        .from("habit_states")
        .select("habits, updated_at")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data && Array.isArray(data.habits)) {
        state.habits = data.habits;
        syncStatusText.textContent = "혀누플 · 혀누쨩의 실시간 클라우드 기록을 보고 있습니다 (읽기 전용)";
      } else {
        state.habits = structuredClone(DEFAULT_HABITS);
        syncStatusText.textContent = "혀누플 · 아직 등록된 클라우드 기록이 없어 기본 화면을 표시 중입니다 (읽기 전용)";
      }
    }
  } catch (err) {
    syncStatusText.textContent = "혀누플 · 클라우드 연결을 확인해 주세요 (오프라인 표시)";
  }

  render();
}

// 클라우드 데이터 저장 (관리자 로그인 상태에서만 동작)
async function saveToCloud() {
  if (!currentUser) return;
  syncStatusText.textContent = "혀누플 · 클라우드에 저장 중...";

  try {
    const { error } = await supabaseClient.from("habit_states").upsert(
      {
        user_id: currentUser.id,
        habits: state.habits,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    );

    if (error) throw error;
    syncStatusText.textContent = "혀누플 · 클라우드에 안전하게 저장됨 (PC · 스마트폰 자동 동기화)";
  } catch (err) {
    syncStatusText.textContent = "혀누플 · 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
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
async function toggleHabit(id) {
  if (!isAdminMode()) return;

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

  render();
  await saveToCloud();
}

// 습관 삭제
async function deleteHabit(id) {
  if (!isAdminMode()) return;

  state.habits = state.habits.filter((item) => item.id !== id);
  render();
  await saveToCloud();
}

// 습관 추가
async function addHabit(name, type) {
  if (!isAdminMode()) return;

  const trimmed = name.trim();
  if (!trimmed) return;

  state.habits.push({
    id: `${type[0]}_${Date.now()}`,
    type,
    name: trimmed,
    history: []
  });

  render();
  await saveToCloud();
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
  checkBtn.disabled = !isAdminMode();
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
    return isDaily ? "등록된 일일 습관이 없습니다." : "등록된 주간 습관이 없습니다.";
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
  return isDaily ? "오늘의 첫 습관을 기다리고 있어요!" : "이번 주 목표를 하나씩 채워가요!";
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

  const dailyDone = dailyHabits.filter((h) => h.history.includes(todayKey)).length;
  const dailyRate = dailyHabits.length > 0 ? Math.round((dailyDone / dailyHabits.length) * 100) : 0;
  dailyCountBadge.textContent = `${dailyDone} / ${dailyHabits.length}`;
  dailyRateText.textContent = `${dailyRate}%`;
  dailyHintText.textContent = getHintMessage(dailyRate, dailyHabits.length, true);
  dailyProgressFill.style.width = `${dailyRate}%`;
  dailyProgressTrack.setAttribute("aria-valuenow", String(dailyRate));

  const weeklyDone = weeklyHabits.filter((h) => h.history.includes(weekKey)).length;
  const weeklyRate = weeklyHabits.length > 0 ? Math.round((weeklyDone / weeklyHabits.length) * 100) : 0;
  weeklyCountBadge.textContent = `${weeklyDone} / ${weeklyHabits.length}`;
  weeklyRateText.textContent = `${weeklyRate}%`;
  weeklyHintText.textContent = getHintMessage(weeklyRate, weeklyHabits.length, false);
  weeklyProgressFill.style.width = `${weeklyRate}%`;
  weeklyProgressTrack.setAttribute("aria-valuenow", String(weeklyRate));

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

  renderHistoryBoard(dailyHabits, now);
}

// 로그인 모달 제어
function openLoginModal() {
  loginError.classList.add("hidden");
  loginError.textContent = "";
  loginModal.classList.remove("hidden");
  loginEmail.focus();
}

function closeLoginModal() {
  loginModal.classList.add("hidden");
  loginForm.reset();
}

openLoginBtn.addEventListener("click", openLoginModal);
closeLoginBtn.addEventListener("click", closeLoginModal);
loginModal.addEventListener("click", (event) => {
  if (event.target === loginModal) {
    closeLoginModal();
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginError.classList.add("hidden");
  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = "로그인 중...";

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: loginEmail.value.trim(),
    password: loginPassword.value
  });

  loginSubmitBtn.disabled = false;
  loginSubmitBtn.textContent = "로그인";

  if (error) {
    loginError.textContent = "이메일 또는 비밀번호가 올바르지 않습니다.";
    loginError.classList.remove("hidden");
    return;
  }

  closeLoginModal();
});

logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
});

// 습관 추가 이벤트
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

addHabitForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = habitInput.value;
  habitInput.value = "";
  await addHabit(value, selectedType);
  habitInput.focus();
});

// 다른 기기에서 수정 후 탭으로 돌아왔을 때 최신 데이터 자동 동기화
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    loadFromCloud();
  }
});

// 초기화 및 인증 상태 감시
async function init() {
  const { data } = await supabaseClient.auth.getSession();
  currentUser = data?.session?.user || null;
  updateModeUI();
  await loadFromCloud();

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    updateModeUI();
    await loadFromCloud();
  });
}

init();
