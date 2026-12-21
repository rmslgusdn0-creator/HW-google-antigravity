# 프로젝트 규칙 (Claude Code 기준 원본)
이 파일이 작업 규칙의 원본이다. 규칙이 바뀌면 이 파일을 먼저 수정한다.
(`AGENTS.md`는 Google Antigravity 시절의 파일이며, 더 이상 갱신하지 않는다.)

## 사용자
- 닉네임: 혀누쨩 (이니셜: HW), 코딩 입문자.

## 답변 규칙
- 모든 답변은 한국어로 한다. 사용자가 영어로 물어도 한국어로 답한다.
- 전문 용어는 처음 나올 때 영어 원어를 괄호로 함께 적는다.
- 요구사항을 정할 때는 한 번에 질문 1개씩 한다.

## 학습·진행 방식 규칙
- 사용자는 이전 단계(레이어)를 탄탄하게 마무리하고 다음 단계로 넘어가는 성향이다.
- 추상적인 기초 개념 요약으로 뭉뚱그려 끝내지 말고, 각 단계에서 직접 해보지 않았거나 놓친 세부 실습·확인 항목을 하나씩 짚어 체크리스트 형태로 관리한다.
- 사용자가 다음 단계를 물을 때는 이전에 제시했던 구체적·실전적 후보 항목(예: 웹페이지 공개 게시, 작은 프로그램 만들기 등)을 누락 없이 정확히 제시한다.
- 한 번에 여러 단계를 건너뛰지 않고, 현재 단계의 미완료 항목을 먼저 확인한 뒤 사용자와 합의하여 다음 단계로 넘어간다.

## 성장 기록 자동 업데이트 규칙
- 새로운 프로젝트 완성, 주요 기능 구현, 의미 있는 학습/도전 등 기록할 만한 큰 이슈를 완료할 때마다 `my-profile/index.html`의 `성장 기록` 타임라인(`#timelineList`) 최상단에 오늘 날짜(`YYYY.MM.DD`), 제목, 한 줄 설명을 추가한다.
- 새로 추가한 항목에는 `NEW` 배지를 달고, 기존 항목의 `NEW` 배지는 제거한다.
- 기록을 추가한 뒤에는 답변에서 어떤 내용을 타임라인에 추가했는지 한 줄로 알려준다.

## 개인정보 규칙
- 공개 웹페이지에는 실제 이메일이나 SNS 링크를 넣지 않는다.

## 작업 환경과 배포
- Windows, 작업 폴더 `work`, PowerShell + Git 사용.
- GitHub 저장소: https://github.com/rmslgusdn0-creator/HW-google-antigravity (`main` 브랜치)
- 배포: GitHub Pages 자동 배포. `git push` 하면 공개 사이트에 바로 반영되므로 푸시 전에 사용자에게 확인한다.
- 공개 URL
  - 프로필 (`my-profile/`): https://rmslgusdn0-creator.github.io/HW-google-antigravity/
  - 혀누플 (`Hyunwoo-plan/`): https://rmslgusdn0-creator.github.io/HW-google-antigravity/Hyunwoo-plan/
- 백엔드/DB: Supabase 무료 플랜 1개 프로젝트(`hyunwoo-plan`, 서울 리전)를 공용으로 사용한다.

## 현재 결과물
- `my-profile/`: 클린 블루 + 벤토 그리드 프로필 페이지. `PROJECTS` 카드에 혀누플 연결. `성장 응원하기` 버튼은 Supabase `profile_cheers` 테이블과 `increment_profile_cheer` RPC로 방문자 클릭 수를 누적한다.
- `Hyunwoo-plan/`: 일일·주간 습관 체크리스트 앱. 달성률, 스트릭, 최근 7일 기록 보드, 습관 추가/삭제. Supabase `habit_states` 테이블 + 행 수준 보안(RLS)으로 방문자는 읽기 전용, 관리자 로그인 시에만 편집 가능하다.
- 루트 `index.html`은 `my-profile/`로 자동 이동한다.

## 파일 지도
프레임워크 없이 HTML · CSS · JavaScript만 사용한다. 폴더 이름과 위치를 바꾸면 공개 주소와 프로필 카드 링크가 깨지므로 바꾸지 않는다.

| 파일 | 역할 |
| --- | --- |
| `index.html` (루트) | `my-profile/`로 자동 이동 |
| `my-profile/index.html` | 프로필 페이지. 카드 순서: hero, 좌우명, 관심사, 목표, 프로젝트, 성장 기록(`#timelineList`), 응원하기 |
| `my-profile/script.js` | 성장 기록 개수 표시, 응원하기 버튼과 Supabase 카운터(`loadCheerCount`, `renderCheerCount`) |
| `my-profile/style.css` | 프로필 스타일 |
| `Hyunwoo-plan/index.html` | 혀누플 화면. 헤더, 달성률 요약, 습관 추가 카드, 일일/주간 목록, 최근 7일 기록 |
| `Hyunwoo-plan/script.js` | 날짜 계산, Supabase 읽기/저장(`loadFromCloud`, `saveToCloud`), 스트릭 계산, 습관 추가/삭제/체크, 화면 그리기(`render`), 관리자 로그인 모달, 시작점 `init` |
| `Hyunwoo-plan/style.css` | 혀누플 스타일 |
| `README.md` | 저장소 소개 |
| `AGENTS.md` | Antigravity 시절 규칙. 갱신하지 않음 |

주의: Supabase 주소와 공개용(publishable) 키가 `my-profile/script.js`와 `Hyunwoo-plan/script.js` 맨 위에 각각 하드코딩되어 있다. 공개용 키라 노출되어도 되지만, 테이블 보안은 행 수준 보안(RLS)에 의존하므로 RLS 설정을 함부로 바꾸지 않는다.

## 다음 연습 리스트
1. 유튜브 숏츠 영상 자동화 (Python + FFmpeg + AI TTS)
2. 혀누플 기능 업그레이드 (카테고리, 월간 히트맵, 오늘의 한 줄 회고)
3. 프로필 페이지 방명록(Guestbook) 기능 (기존 Supabase 활용)
4. 두 번째 작은 웹 앱 (운동 기록장, 영화 별점 노트, 포모도로 타이머 등) 후 프로필에 연결
5. 실전 Git 브랜치(Branch) · 병합(Merge) 연습
