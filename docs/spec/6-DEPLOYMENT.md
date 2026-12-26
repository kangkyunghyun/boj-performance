# 6 배포

기준: [연동 계약](4-1-CONTRACT.md), [검증](5-1-VERIFICATION.md).

<br>

### 6-1 배포 경로

| 단계 | 내용 |
|---|---|
| 빌드 | 없음<br>확장 소스 폴더가 그대로 배포물 |
| 버전 | `manifest.json`의 `version`<br>스토어에 제출할 때마다 올림 |
| 릴리스 노트 | 버전마다 노트 파일 `v<버전>.md` 하나가 원본<br>release·hotfix 브랜치에서 버전을 올릴 때 함께 씀<br>절은 `### Features`, `### Fixes`, `### Internal`. 절별로 보이는 곳은 아래 표 |
| 패키지 | `main`의 버전 태그 `v<버전>`을 push하면 태그와 `version`이 같은지 확인하고 확장 소스 폴더를 zip 하나로 묶음<br>zip 최상위에 `manifest.json`이 있음<br>zip을 첨부하고 노트 파일을 본문으로 한 GitHub Release를 만듦<br>노트 파일이 없거나 비면 Release를 만들지 않고 실패 |
| 제출 | 같은 zip을 Chrome 웹 스토어, 네이버 웨일 스토어, Firefox Add-ons에 각각 제출<br>스토어별로 `manifest.json`을 고치지 않음 |
| 제출 방법 | Chrome, Firefox: 사람이 버전과 확인 문구를 넣어 시작하는 자동 제출<br>`main`의 최신 커밋이 그 버전 태그일 때만 제출<br>Firefox는 `### Internal` 절을 뺀 노트를 버전 노트(`ko`)로 보냄. 남는 절이 없으면 노트 없이 제출<br>노트 파일이 없으면 업로드 전에 실패<br>자동 제출이 실패하면 같은 태그 커밋에서 zip을 만들어 사람이 올림 |
| 웨일 제출 | 배포 요청에 웨일이 포함되면 추가 확인 없이 Aside `--account u1`로 개발자 화면에서 BOJ Performance의 버전과 상태를 확인함. 같은 버전이 심사 중이거나 승인됐으면 다시 제출하지 않음<br>GitHub Release의 zip을 올리고 `새로운 기능`에 `### Internal` 절을 뺀 공개 노트를 평문으로 입력한 뒤 리뷰를 요청함 |
| 반영 | 스토어별 심사 뒤 설치한 사용자에게 업데이트됨 |
| 랜딩만 배포 | `develop`의 변경이 확장 소스 폴더와 `manifest.json`을 바꾸지 않으면 버전을 올리지 않고 `develop`을 `main`에 병합해 랜딩만 배포함([D-034](DECISIONS.md#d-034))<br>버전 태그, GitHub Release, 스토어 제출 없음. 병합 뒤 `main`을 `develop`에 되합침 |

| 노트 절 | 내용 | 보이는 곳 |
|---|---|---|
| `### Features` | 사용자에게 보이는 새 기능 | GitHub Release, 랜딩, Firefox 버전 노트, 웨일 `새로운 기능` |
| `### Fixes` | 사용자에게 보이는 수정 | GitHub Release, 랜딩, Firefox 버전 노트, 웨일 `새로운 기능` |
| `### Internal` | 배포, 테스트, 문서 같은 내부 변경 | GitHub Release에만 |

앞 버전 이후 어느 스토어에 나가지 않은 변경도 다음 버전 노트에 넣는다.

<br>

### 6-2 호환 조건

| 변경 | 조건 |
|---|---|
| `host_permissions`에 새 호스트 추가, 경고가 붙는 `permissions` 추가 | Chrome 정책상 새 권한 경고 대상<br>업데이트 뒤 사용자가 새 권한을 승인할 때까지 확장이 꺼질 수 있음. `declarativeNetRequestWithHostAccess`도 Chromium 158에서 "모든 페이지에서 콘텐츠 차단"으로 표시됨 |
| Firefox 확장 ID | `browser_specific_settings.gecko.id`는 `{e8f7a9c2-4b1d-4f3e-8a5c-9b2d1e0f3a4c}`<br>Firefox Add-ons에 등록된 ID와 같아야 하고 바꾸지 않음 |
| Firefox 최소 버전 | `strict_min_version` `140.0`<br>140 미만 Firefox는 이 버전부터 업데이트를 받지 못함 |
| Firefox 데이터 수집 선언 | `data_collection_permissions.required`는 `none`<br>2-2-6에 따라 다른 서버로 데이터를 보내지 않음 |
| Chrome, Whale의 `browser_specific_settings` | 쓰지 않는 키<br>확장 관리 화면에 경고가 보일 수 있으나 동작에는 영향 없음 |

<br>

### 6-3 배포 전후 확인

| 시점 | 확인 |
|---|---|
| 제출 전 | 압축 해제 확장으로 5-1의 검증 케이스 전체 확인 |
| 웨일 리뷰 요청 후 | 대시보드에서 제출한 버전과 `심사 중` 상태를 확인하고 공개 여부와 구분해 보고 |
| 반영 후 | 스토어에서 업데이트한 설치본으로 BOJP-QA-001 확인 |
| 태그 push 뒤 | GitHub Release 본문이 노트 파일과 같음<br>랜딩 업데이트 소식에 새 버전이 보임(BOJP-QA-046) |

<br>

### 6-4 되돌리기

되돌릴 때는 이전 버전의 내용을 버전 번호를 올려 다시 제출한다.

<br>

### 6-5 랜딩 페이지

확장 소개와 업데이트 소식을 보이는 정적 페이지다. 확장 밖에 있고 확장은 이 페이지에 요청하지 않는다.

| 항목 | 내용 |
|---|---|
| 주소 | `https://boj-performance.nageunelab.com/`<br>Cloudflare DNS의 CNAME(`boj-performance` → `kangkyunghyun.github.io`, DNS only)과 저장소 Pages 커스텀 도메인, HTTPS 강제. 배포가 Actions라 `CNAME` 파일은 두지 않음<br>예전 GitHub Pages 기본 주소는 GitHub가 새 주소로 301 넘김<br>manifest `homepage_url`([4-1-6](4-1-CONTRACT.md#4-1-6-외부-링크)) |
| 소스 | 저장소의 랜딩 폴더. 빌드와 외부 라이브러리 없이 그대로 올림. 외부 스크립트는 방문 통계용 Google 태그(gtag.js) 하나 |
| 배포 | GitHub Pages(소스: GitHub Actions)<br>`main` push 가운데 랜딩 폴더나 배포 워크플로가 바뀐 경우와 수동 실행<br>`github-pages` 환경이 `main`만 허용해 다른 브랜치에서는 배포하지 않음<br>확장 변경 없이 랜딩만 바뀌었으면 release 없이 `main`에 넣음([6-1](#6-1-배포-경로)의 랜딩만 배포) |
| 내용 | 메뉴 줄(로고, 구역 링크, GitHub 버튼, 설치 버튼), 제목과 한 줄 소개, 설치 버튼과 다른 브라우저 링크, 브라우저 창 안의 채점 현황 캡처, 카드가 보여 주는 것, 카드 읽는 법(카드를 크게 그리고 번호로 설명), 기능 3개, 개인정보 약속과 자주 묻는 질문, 업데이트 소식, 설치 권유와 스토어 링크 3개, 바닥글의 GitHub 저장소와 이슈 링크, 저작권 표기와 개인정보 처리방침 링크<br>개인정보 구역에는 저장소 링크를 따로 두지 않음 |
| 디자인 | 색은 확장 카드에서 가져옴: 먹색 내 막대, 회색 막대, 상위 비율 파란색 하나. 바탕은 흰색, 첫 화면은 늘 어두운 흑연색 면, 설치 권유는 파란 면. 색 있는 면은 이 둘뿐이고 나머지는 흰 면에 얇은 선<br>장식은 분포 막대. 문체는 해요체<br>스크립트 없이 HTML·CSS로 동작(자주 묻는 질문은 `details`). 아코디언은 펼칠 때 높이가 늘어나는 모션(지원 브라우저만, 동작 줄이기 설정이면 없음) |
| 공유 미리보기 | 첫 페이지 `og:image`, `twitter:image`는 `/assets/og-image.png?v=2`(1200x630). 옅은 회색 바탕 가운데 앱 아이콘을 400x400 둥근 판으로 크게(높이의 63%) 두고 아래에 서비스 이름. 아이콘은 128px PNG를 늘리지 않고 벡터 원본 `landing/assets/icon.svg`에서 그림. 정사각형으로 잘리는 미리보기를 위해 아이콘과 글자는 가운데 630x630 안<br>폭, 높이, 대체 글을 `og:image:width`, `og:image:height`, `og:image:alt`에 적음. 채점 현황 캡처는 본문과 README에서만 씀<br>LinkedIn은 미리보기를 캐시하므로 이미지를 바꾸면 Post Inspector로 주소를 다시 긁음 |
| GitHub 버튼 | 메뉴 줄의 설치 버튼 왼쪽. GitHub 마크(공식 원본, 글자색 상속)와 Star 수. 저장소를 새 창으로 엶<br>Star 수는 `GET https://api.github.com/repos/kangkyunghyun/boj-performance`의 `stargazers_count`. 0 이상의 정수일 때만 숫자를 보이고, 받기 전과 실패했을 때는 마크만<br>접근성 이름 "GitHub 저장소", Star 수가 있으면 "GitHub 저장소, Star N개"<br>폭 640px 이하에서는 숫자를 접고 접근성 이름에만 남김. 폭 400px 이하에서는 메뉴 줄 간격과 버튼 안쪽 여백, 로고 글자를 줄여 폭 360px까지 로고 글자가 한 줄<br>개인정보 처리방침 페이지는 마크만 두고 Star 수를 싣지 않음 |
| 업데이트 소식 | `GET https://api.github.com/repos/kangkyunghyun/boj-performance/releases?per_page=10`에서 draft가 아닌 최근 3개<br>최신 하나만 펼침. 버전 이름과 게시 날짜를 보임<br>본문은 `### Internal` 절을 빼고 제목, 목록, 문단, `` `코드` ``만 글자로 보임. 본문의 HTML은 해석하지 않고 글자 그대로 |
| 캐시 | 받은 릴리스 3개와 Star 수를 탭의 `sessionStorage`에 두고 같은 탭에서는 다시 요청하지 않음<br>인증 없는 GitHub API 한도가 IP당 시간당 60회 |
| 실패 | 요청 실패, 응답 형식 오류, Release 0개이면 "업데이트 소식을 불러오지 못했어요" 문구. GitHub 릴리스 페이지 링크는 늘 보임 |
| 색 | 운영체제 색 모드(`prefers-color-scheme`)만 따름. 전환 버튼 없음<br>어두운 모드에서는 채점 현황 캡처도 어두운 테마 캡처로 바뀜 |
| 개인정보 처리방침 | `/privacy/`. 운영자는 나그네랩(대표 강경현), 연락처와 보호책임자 메일은 `privacy@nageunelab.com`. 사업자 정보는 넣지 않음<br>개인정보 보호위원회 작성지침의 항목 순서를 따르고, 처리하지 않는 항목은 "처리하지 않음"으로 둠<br>확장은 BOJ 로그인 아이디를 BOJ 조회 주소에만 쓰고, 표본은 탭의 `sessionStorage`에만 둠. 랜딩 접속 기록은 GitHub(Pages, API)가 받음(위탁, 미국 이전). 홈페이지의 세션 저장소 항목은 업데이트 소식과 Star 수<br>홈페이지 방문 통계(Google Analytics 4)의 항목, 보관 기간, Google LLC 위탁과 미국 이전, 쿠키(`_ga`, `_ga_00N6X7MDE4`)와 거부 방법을 적음. 쿠키 동의 창은 두지 않음. 동작이 바뀌면 같은 작업에서 고치고 시행일과 이전 내용을 알림 |
| 방문 통계 | Google Analytics 4(측정 ID `G-00N6X7MDE4`). 첫 페이지와 처리방침에 넣고 확장 프로그램에는 넣지 않음<br>스토어 링크 클릭을 이벤트로 남김: `click_chrome_store`, `click_firefox_store`, `click_whale_store`(링크 주소의 호스트로 구분)<br>보관 기간은 이벤트와 사용자 데이터 14개월, 새 활동 시 재설정 끔<br>랜딩의 "BOJ 밖으로 보내지 않음" 같은 문구는 확장 프로그램에 대한 것임을 밝힘. 방문 통계는 처리방침에만 적고 랜딩 본문에는 따로 쓰지 않음 |
| 운영 표기 | 사이트에 나오는 운영자는 "나그네랩(대표 강경현)"으로 통일(처리방침). 푸터는 저작권 표기 "© 2026 Nageune Lab"(`https://nageunelab.com` 링크)만 둠. 연도는 처음 공개한 해이고, 해가 바뀌면 첫 release에서 "© 2026–<올해>"로 고침. 처리방침에는 상호 "나그네랩"을 씀<br>스토어 게시자와 스토어 지원 이메일(`kyunghyun@nageunelab.com`)은 개인(비판매자) |
| 검색 노출 | 각 페이지에 고유한 제목, 설명, `canonical`. 첫 페이지에 Open Graph, `twitter:card`, 네이버 사이트 소유 확인 meta, JSON-LD `SoftwareApplication`(화면에 있는 값만)<br>사이트 루트에 `robots.txt`(전체 허용, 사이트맵 줄), `sitemap.xml`(첫 페이지와 처리방침), IndexNow 키 파일<br>핵심 사실(비교하는 제출 수, 실행 시간과 메모리, 지원 브라우저, 무료)은 글자로 둠. 질문형 페이지, 키워드 반복, `llms.txt`는 두지 않음<br>네이버 서치어드바이저: 사업용 계정 nageunelab에 등록(2026-12-04). 옛 개인 계정 태그는 2026-12-04에 뺐다 |

<br>

### 6-6 운영 알림

스토어 심사, GitHub Actions 실패, 스토어 리뷰, 매일 사용자 수를 Slack `#boj-performance-bot` 채널 하나로 받는다([D-035](DECISIONS.md#d-035)). 나그네랩 서비스들이 함께 쓰는 Google Apps Script가 보내고, 이 저장소 밖에서 운영자가 고친다. 확장과 이 저장소의 워크플로는 알림에 관여하지 않는다.

| 항목 | 내용 |
|---|---|
| 채널 | `#boj-performance-bot`. 문의, 피드백 알림은 없음(확장과 랜딩에 문의 기능이 없음) |
| 웹훅 | Apps Script 스크립트 속성에만 둠. 저장소, 문서, 코드에 적지 않음 |
| 형식 | 첫 줄 `{이모지} {종류} \| {대상} \| {값}`. 같은 줄의 값은 ` \| `로 나눔<br>사용자 입력(리뷰 본문)은 Slack 특수 문자 `&`, `<`, `>`를 바꿔 넣음. 리뷰 작성자는 스토어에 공개된 표시 이름을 넣고, 이메일은 넣지 않음 |
| 실패 | Slack 전송 실패는 로그만 남기고 다시 보내지 않음. 같은 메일은 메시지 ID로 한 번만 보냄<br>스크립트 자체 오류는 Apps Script가 운영 메일함으로 실패 메일을 보냄 |

| 알림 | 주기 | 감지 | 형식 |
|---|---|---|---|
| 심사 | 5분마다 | 운영 메일함의 최근 2일 스토어 메일<br>Chrome `chromewebstore-noreply@google.com`, Firefox `nobody@mozilla.org`(제목 `Mozilla Add-ons:`), 웨일 `whale_noreply@navercorp.com`(다른 메일함에서 전달 규칙으로 운영 메일함에 들어옴) | `✅/⚠️/📮 심사 \| {스토어} \| {상태}`<br>`BOJ Performance {버전}`<br>`<스토어 링크\|스토어에서 보기>` |
| GitHub 실패 | 5분마다 | 운영 메일함의 `notifications@github.com` 메일 중 제목이 `[kangkyunghyun/boj-performance] Run failed:` 또는 `PR run failed:`인 것 | `🔴 실패 \| {워크플로}`<br>`{브랜치 또는 PR 제목} \| {커밋 7자}`<br>`<실행 링크\|GitHub에서 보기>` |
| 리뷰 | 1시간마다 | Chrome 리뷰 페이지(`hl=ko`, 한국어 리뷰)와 평점 수, Firefox AMO ratings API(개발자 답글 제외), 웨일 네이버 댓글 API(`p_2633`)<br>처음 실행 때 있던 리뷰는 보내지 않음 | `⭐ 리뷰 \| {스토어} \| ★★★★★`<br>`> {본문 전체}`(본문이 없으면 `글 없이 별점만 남김`)<br>`{작성자} \| 버전 {버전} \| <링크\|스토어에서 보기>`<br>Chrome 평점 수만 늘면 `⭐ 새 평점 \| Chrome 웹 스토어 \| 평점 N개 → M개 (평균 X)` |
| 매일 사용자 수 | 매일 09시(Asia/Seoul) | 스토어가 공개하는 값. 정의는 아래 표 | `📊 사용자 수 \| {M/d}`<br>`Chrome N (+d) \| Firefox N \| 웨일 N`<br>`합계 N (+d)` |

스토어마다 사용자 수의 정의가 달라 합계는 성격이 다른 값을 더한 참고치다. 추세를 볼 때는 스토어별 값을 따로 본다.

| 스토어 | 값 | 정의 |
|---|---|---|
| Chrome 웹 스토어 | 상세 페이지의 사용자 수 | 최근 1주 동안 확장을 켠 사용자(주 단위 활성). 전날과의 차이를 `(+d)`로 보임 |
| Firefox Add-ons | AMO API `average_daily_users` | 하루 평균 사용자 |
| 웨일 스토어 | 설치 수 빼기 삭제 수 | 지금까지의 순 설치 수. 활성 여부와 무관 |

처리방침([6-5](#6-5-랜딩-페이지))은 바꾸지 않는다. 문의 기능이 없고, 리뷰와 사용자 수는 스토어에 공개된 값을 읽을 뿐 확장이나 랜딩이 모으는 정보가 아니다.
