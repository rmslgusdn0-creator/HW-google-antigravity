// 1. 성장 기록 개수 자동 표시
const timelineList = document.getElementById("timelineList");
const timelineCount = document.getElementById("timelineCount");

if (timelineList && timelineCount) {
  const count = timelineList.querySelectorAll(".timeline-item").length;
  timelineCount.textContent = `총 ${count}개의 기록`;
}

// 2. 응원하기 버튼 & Supabase 클라우드 누적 카운터
const SUPABASE_URL = "https://cfupsbzboqrzpdtdwsbj.supabase.co";
const SUPABASE_KEY = "sb_publishable_SaBJAKsb0W2MxSuDilcTWQ__C1ITIIt";

const supabaseClient =
  window.supabase && window.supabase.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

const cheerBtn = document.getElementById("cheerBtn");
const cheerCountEl = document.getElementById("cheerCount");
const cheerMessageEl = document.getElementById("cheerMessage");

const messages = [
  "감사합니다! 큰 힘이 됩니다!",
  "할 수 있다! 오늘도 한 걸음 더!",
  "따뜻한 응원 덕분에 힘이 나요!",
  "성장을 지켜봐 주셔서 고마워요!"
];

let cheerCount = 0;
let messageTimer;

function renderCheerCount(value) {
  cheerCount = Number(value) || 0;
  cheerCountEl.textContent = cheerCount.toLocaleString("ko-KR");
}

async function loadCheerCount() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from("profile_cheers")
      .select("count")
      .eq("id", "main")
      .maybeSingle();

    if (!error && data) {
      renderCheerCount(data.count);
    }
  } catch {
    // 네트워크 오류 시 현재 화면 값 유지
  }
}

cheerBtn.addEventListener("click", async () => {
  // 클릭 즉시 화면에 반영 (부드러운 반응)
  renderCheerCount(cheerCount + 1);

  // 숫자가 살짝 커지는 애니메이션 효과
  cheerCountEl.classList.remove("pop");
  void cheerCountEl.offsetWidth;
  cheerCountEl.classList.add("pop");
  setTimeout(() => cheerCountEl.classList.remove("pop"), 180);

  // 응원 문구 표시
  const nextMessage = messages[(cheerCount - 1) % messages.length];
  cheerMessageEl.textContent = nextMessage;

  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    cheerMessageEl.textContent = "작은 클릭이 큰 힘이 됩니다!";
  }, 2600);

  // 클라우드 데이터베이스에 +1 영구 누적 저장
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient.rpc("increment_profile_cheer");
      if (!error && typeof data === "number") {
        renderCheerCount(data);
      }
    } catch {
      // 일시적 통신 오류 무시
    }
  }
});

// 다른 탭/기기에서 돌아왔을 때 최신 응원 수 자동 동기화
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    loadCheerCount();
  }
});

loadCheerCount();
