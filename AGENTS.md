# AGENTS.md

백준(BOJ) 채점 현황 페이지에 내 제출의 실행 시간·메모리 위치를 그래프로 보여주는 브라우저 확장(Manifest V3). Chrome·Whale·Firefox 스토어에 배포한다.

## 구조

빌드 도구와 패키지 매니저가 없다. `src/`가 곧 배포물이다.

```
src/
├── manifest.json   content script 주입 범위, 권한
├── rules.json      BOJ 조회 요청의 Sec-Fetch-* 헤더 규칙(BOJ가 document가 아닌 요청을 빈 본문으로 막음)
├── js/             전역 함수 공유. manifest의 js 배열 순서가 곧 의존 순서
│   ├── utils.js    로그인 ID, 언어 필터 값의 언어명, 다크 모드 감지
│   ├── api.js      /status HTML을 fetch → DOMParser로 크롤링
│   ├── data.js     내 기록 선택, 분포 구간, 상위 % 계산
│   ├── ui.js       카드 DOM 생성·삽입
│   ├── graph.js    Chart.js 렌더링
│   ├── main.js     진입점
│   └── libs/chart.js  Chart.js v4.4.1 공식 압축본(dist/chart.umd.js) 그대로. 수정 금지
└── css/            layout / card / tooltip / theme(다크)
scripts/            배포 자동화 전용. 확장에 들어가지 않음. Node 표준 라이브러리와 셸만
├── package.sh      버전·태그 검사 뒤 src/를 zip
├── publish-chrome.js   Chrome Web Store API 업로드·게시
├── publish-firefox.js  AMO API 업로드·검증 대기·버전 생성(노트는 Internal 제외)
└── lib.js          환경 변수, API 호출 공용
landing/            GitHub Pages 랜딩(소개, 캡처, 스토어 링크, 업데이트 소식), privacy/ 개인정보 처리방침, robots.txt·sitemap.xml·IndexNow 키, analytics.js 방문 통계(GA4). 빌드·외부 라이브러리 없음(외부 스크립트는 gtag.js만). 확장에 들어가지 않음
└── landing.js      Releases API → 노트 표시. Internal 거르기를 publish-firefox.js도 require
docs/releases/      버전별 릴리스 노트 원본 v<버전>.md. 형식은 그 폴더 README
docs/copy/          스토어 설명·커뮤니티 홍보글 원본. 붙여 넣기와 게시는 사람이 함
tests/              계산·표본 저장·노트 처리 순수 함수 테스트. node --test, 의존성 없음
├── load.js         src/js/*.js(libs 제외)를 manifest 순서대로 node:vm 한 컨텍스트에 읽음
└── *.test.js
```

흐름: `problem_id` 있고 `contest_id` 없는 status 페이지 → 로그인 ID 확인 → 내 정답 제출 첫 페이지 조회 → 비교 언어(언어 필터 그대로, 없으면 모든 언어)와 내 최고 기록 결정 → 카드 삽입(스켈레톤) → 정답 제출 최대 10페이지(약 200건) 순차 크롤링 → 차트(다 받은 뒤 한 번). 표본은 탭의 `sessionStorage`에 두고 같은 탭에서 다시 열면 새 제출만 받아 붙인다([4-3-2](docs/spec/4-3-STATE-MANAGEMENT.md#4-3-2-세션-저장소)).

## BOJ 의존점 (깨지면 여기부터 본다)

확장은 BOJ HTML 크롤링에 전적으로 의존한다. "작동 안 함" 제보는 대부분 BOJ 쪽 변경이다. 의존하는 도메인·주소·셀렉터·표 열은 [docs/spec/4-1-CONTRACT.md](docs/spec/4-1-CONTRACT.md), 깨졌을 때의 증상은 [4-4-2](docs/spec/4-4-EXECUTION.md#4-4-2-boj-쪽-변경과-증상)에 있다. 진단 절차는 `.claude/skills/boj-diagnose/SKILL.md`.

## 스펙

제품 스펙 세트는 `docs/spec/`에 있다. 문서 역할과 명세↔코드 대응은 [docs/spec/AGENTS.md](docs/spec/AGENTS.md).

## 규칙

- 의존성·빌드 도구·번들러를 추가하지 않는다. Vanilla JS 전역 함수 구조를 유지한다. `scripts/`, `tests/`도 Node 표준 라이브러리만 쓰고 `package.json`을 두지 않는다.
- 새 JS 파일은 `manifest.json`의 `js` 배열에 의존 순서대로 넣는다.
- BOJ 요청 수를 늘리지 않는다. 페이지 1회당 최대 11회(내 기록 1 + 크롤링 10)가 상한이다.
- `innerHTML`에 넣는 값은 BOJ DOM 출처로 한정한다. 외부 입력을 넣지 않는다.

## 검증

계산과 표본 저장 함수는 `node --test`(저장소 루트, 인자 없이)로 확인한다. BOJ에 요청하지 않는다. 어떤 검증 케이스가 자동인지는 [5-1](docs/spec/5-1-VERIFICATION.md). 테스트는 확장 코드를 바꾸지 않고 `tests/load.js`로 전역 함수를 꺼낸다.

DOM과 BOJ 응답에 기대는 부분(결과 표 읽기, 카드, 차트, 테마)은 실제 브라우저에서 확인한다.

1. `chrome://extensions` → 개발자 모드 → 압축해제된 확장 로드 → `src/` 선택(수정 후엔 새로고침).
2. 로그인 상태에서 내 정답 기록이 있는 문제의 status 페이지를 연다. 예: `https://acmicpc.net/status?problem_id=1000`
3. 표 위에 "실행 시간 / 메모리" 카드 2개와 내 막대 강조, 상위 %가 보이면 정상. 언어 필터 변경 후에도 확인.

BOJ 로그인 세션이 필요한 확인은 Aside `--account u1`로 할 수 있다(BOJ 로그인됨).

## 릴리스

절차는 `create-release` 스킬.

1. `release/<버전>` 또는 `hotfix/<버전>` 브랜치에서 `src/manifest.json`의 `version`을 올리고 `docs/releases/v<버전>.md` 노트를 쓴다([형식](docs/releases/README.md)). 계속 알릴 기능이 생겼으면 `release-copy` 스킬로 스토어 설명(`docs/copy/1-1`)의 기능 목록에 더한다. 홍보글은 설명 문장을 바꿀 만큼 클 때만 고친다. 스토어 설명란에 버전별 변경은 쓰지 않는다.
2. 그 브랜치를 PR로 `main`에 병합하고 병합 커밋에 `v<버전>` 태그를 단다. 이어서 `main`을 `develop`에 되합치는 PR을 병합한다.
3. 태그 push로 `release.yml`이 태그와 manifest 버전을 맞춰 보고 `boj-performance-v<버전>.zip`을 첨부하고 노트 파일을 본문으로 한 GitHub Release를 만든다. 노트 파일이 없으면 실패한다. 랜딩 업데이트 소식은 이 Release를 읽는다.
4. Actions에서 `main`을 대상으로 게시 워크플로를 수동 실행한다. 입력은 `version`과 확인 문구다.
   - `Publish Chrome Web Store`: 확인 문구 `publish-chrome`
   - `Publish Firefox Add-ons`: 확인 문구 `publish-firefox`
   - CLI: `gh workflow run publish-chrome.yml --ref main -f version=<버전> -f confirm_publish=publish-chrome`
5. 스토어 배포 요청에 웨일이 포함되면 추가 확인 없이 Aside `--account u1`로 [웨일 심사 요청](.claude/skills/create-release/SKILL.md#웨일-심사-요청) 절차를 따른다. 같은 버전이 심사 중이거나 승인됐으면 다시 제출하지 않는다.
6. Chrome이나 Firefox 자동 제출이 실패하면 `create-release` 스킬의 "자동화가 실패했을 때"대로 로컬에서 zip을 만들어 손으로 올린다.

랜딩만 배포: `develop`에 쌓인 변경이 확장(`src/`, manifest)을 바꾸지 않으면 release 없이 head `develop`, base `main` PR을 merge commit으로 병합해 랜딩만 배포할 수 있다. 버전·태그·Release·스토어 제출은 하지 않는다. PR 전에 `git diff --stat origin/main origin/develop -- src/`가 비었는지 확인한다. 병합 뒤 `pages.yml` 배포를 확인하고 `main`을 `develop`에 되합친다. 절차는 `create-release` 스킬.

스토어: [Chrome](https://chromewebstore.google.com/detail/boj-performance/bklabnmnfggmenngdnlndikconflcbij), [Whale](https://store.whale.naver.com/detail/clhhbjiamhmgpehbmmacbppbiiijccpd), [Firefox](https://addons.mozilla.org/ko/firefox/addon/boj-performance).

게시 워크플로가 쓰는 저장소 Secrets(Settings → Secrets and variables → Actions):

| 이름 | 용도 |
|---|---|
| `CHROME_CLIENT_ID`, `CHROME_CLIENT_SECRET`, `CHROME_REFRESH_TOKEN` | Chrome Web Store API OAuth |
| `CHROME_PUBLISHER_ID` | Chrome Web Store 게시자 ID |
| `FIREFOX_JWT_ISSUER`, `FIREFOX_JWT_SECRET` | AMO API 키 |

## 브랜치와 커밋

git flow를 쓴다.

| 브랜치 | 갈라지는 곳 | PR base | 병합 방식 | 용도 |
|---|---|---|---|---|
| `main` | | | | 스토어에 배포된 상태. 직접 커밋 금지 |
| `develop` | `main` | | | 다음 배포 통합. 직접 커밋 금지 |
| `feature/<이슈번호>-<영어-kebab>` | `develop` | `develop` | squash | 기능, 문서, 리팩토링, CI |
| `release/<버전>` | `develop` | `main` | merge commit | 버전 올리기, 배포 직전 수정 |
| `hotfix/<버전>` | `main` | `main` | merge commit | 배포본 긴급 수정(예: BOJ 쪽 변경 대응). 버전 올림 포함 |
| `develop` 랜딩 배포 | | `main` | merge commit | `develop`의 변경이 `src/`와 manifest를 바꾸지 않을 때 랜딩만 배포. 버전·태그·Release·스토어 제출 없음 |
| `main` 되합치기 | | `develop` | merge commit | release·hotfix·랜딩 배포를 `main`에 병합한 뒤 `develop`에 반영 |

- `main`, `develop`은 저장소 규칙(Settings → Rules)으로 보호한다. PR로만 병합하고 `test`(Validation)와 `gitleaks`(Security)가 통과해야 한다. 강제 push와 삭제는 막혀 있다.
- 작업은 GitHub 이슈부터 연다. 브랜치 이름과 PR 제목에 이슈 번호를 적고 PR 본문에 `Close #번호`를 넣는다. Dependabot의 액션 업데이트 PR(`dependabot/...` 브랜치)은 예외로, 이슈 없이 검토 뒤 squash 병합한다.
- 태그 `v<버전>`은 release·hotfix가 `main`에 병합된 커밋에 단다. 버전은 release·hotfix 브랜치에서만 올린다.
- PR은 Draft로 열고 `.github/pull_request_template.md`를 채운다.
- 브랜치를 만들기 전에 `git fetch`로 기준 브랜치를 최신으로 맞춘다.
- 커밋 메시지: `<type>: <한글 설명>`. type은 `feat`, `fix`, `refactor`, `docs`, `chore`, `ci`.
  - 예: `fix: 백준 도메인 변경(acmicpc.net) 대응`
  - 에이전트가 커밋하면 끝에 빈 줄과 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`를 붙인다.
- 이슈 제목: 커밋 형식 `<type>: <한글 설명>`. 예: `fix: 채점 현황 카드 미표시`
- PR 제목: 커밋 형식 뒤에 ` (#이슈번호)`. 예: `fix: 백준 도메인 변경(acmicpc.net) 대응 (#12)`
- 커밋·푸시·PR 생성·병합·태그는 요청받았을 때만 한다.

## 스킬

`.claude/skills/`에 있다.

| 스킬 | 용도 |
|---|---|
| `create-issue` | GitHub 이슈 생성 |
| `create-branch` | 이슈 번호로 git flow 브랜치 생성 |
| `create-commit` | 규칙에 맞는 커밋 |
| `create-pr` | Draft PR 생성·갱신, 머지 뒤 로컬 브랜치 정리 |
| `request-codex-review` | 로컬 Codex CLI 리뷰와 지적 판단 |
| `create-release` | release·hotfix, 랜딩만 배포, 태그, 되합치기, 스토어 게시 |
| `release-copy` | 릴리스 노트에서 계속 알릴 기능을 골라 스토어 설명·홍보글(`docs/copy/`)에 반영 |
| `boj-diagnose` | "작동 안 함"일 때 BOJ 쪽 변경 진단 |

## CI

| 워크플로 | 검사 | 실행 | 결과 |
|---|---|---|---|
| `.github/workflows/validation.yml` | `node --test`, `src/` zip에 `manifest.json`이 있는지 | `develop`, `main` 대상 PR과 push | 실패하면 실패 |
| `.github/workflows/security.yml` | gitleaks 비밀값 검사 | `develop`, `main` 대상 PR과 push | 찾으면 실패 |
| `.github/workflows/codeql.yml` | CodeQL(JavaScript, Actions). `src/js/libs/chart.js` 제외 | `develop`, `main` 대상 PR, `develop` push, 주 1회 | Security 탭에 보고만 하고 PR을 막지 않음 |
| `.github/workflows/release.yml` | 태그와 manifest 버전 일치, zip, 노트 파일 본문의 GitHub Release | `v*.*.*` 태그 push | 버전이 다르거나 노트 파일이 없으면 실패 |
| `.github/workflows/publish-chrome.yml` | `main`, 확인 문구, 태그가 `main` 최신 커밋인지 확인 뒤 Chrome Web Store 업로드·게시 | 수동 | 심사 요청까지. 공개는 심사 뒤 |
| `.github/workflows/publish-firefox.yml` | 같은 확인 뒤 AMO 업로드·검증 대기·버전 생성. 노트는 Internal을 뺀 `docs/releases/v<버전>.md` | 수동 | 심사 요청까지. 공개는 심사 뒤 |
| `.github/dependabot.yml` | 워크플로가 고정한 GitHub Actions SHA 업데이트 | 주 1회, `develop` 대상 PR 하나로 묶음 | 사람이 검토 뒤 병합 |
| `.github/workflows/pages.yml` | `landing/`을 GitHub Pages에 배포 | `main` push 중 `landing/**`·`pages.yml` 변경, 수동(`main`만. `github-pages` 환경이 `main`만 허용) | 배포 실패하면 실패 |

빌드 CI는 없다. 저장소 설정에서 액션 SHA 고정을 강제한다(태그로 쓰면 워크플로가 실행되지 않는다).
