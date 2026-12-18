// 1. 성장 기록 개수 자동 표시
const timelineList = document.getElementById("timelineList");
const timelineCount = document.getElementById("timelineCount");

if (timelineList && timelineCount) {
  const count = timelineList.querySelectorAll(".timeline-item").length;
  timelineCount.textContent = `총 ${count}개의 기록`;
}

// 2. 응원하기 버튼 & 횟수 저장 (브라우저를 새로고침해도 유지됩니다)
const STORAGE_KEY = "hyeonujjang_cheer_count";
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
try {
  cheerCount = Number(localStorage.getItem(STORAGE_KEY) || "0");
} catch {
  cheerCount = 0;
}
cheerCountEl.textContent = cheerCount.toLocaleString("ko-KR");

let messageTimer;

cheerBtn.addEventListener("click", () => {
  cheerCount += 1;
  try {
    localStorage.setItem(STORAGE_KEY, String(cheerCount));
  } catch {
    // 저장이 제한된 환경에서도 화면 숫자는 정상적으로 올라갑니다
  }
  cheerCountEl.textContent = cheerCount.toLocaleString("ko-KR");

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
});
