---
name: create-release
description: 새 버전을 스토어에 내거나 배포본을 긴급 수정할 때 사용한다. "릴리스 해줘", "1.0.5 배포 준비", "hotfix 내야 해", "버전 올리고 태그 달아", "스토어에 게시해"처럼 요청할 때 쓴다. release·hotfix 브랜치, 버전 올리기, main 병합 뒤 태그와 develop 되합치기, 자동 Release와 스토어 게시 워크플로 순서가 정해져 있으니 이 스킬을 따른다.
---

# 릴리스와 핫픽스

## 순서

| 순서 | 단계 | 할 일 |
|---|---|---|
| 1 | 브랜치 | create-branch로 `release/<버전>`(`origin/develop` 기준) 또는 `hotfix/<버전>`(`origin/main` 기준) |
| 2 | 버전 | `src/manifest.json`의 `version`을 `<버전>`으로 올림. hotfix는 수정 커밋도 이 브랜치에 둠 |
| 3 | 노트 | `docs/releases/v<버전>.md`를 씀. 형식은 `docs/releases/README.md`. 앞 태그 이후 `git log`와 병합된 PR을 보고 사용자 문구로 쓰며 PR 제목을 옮기지 않음 |
| 4 | 문구 | release-copy로 계속 알릴 기능이 있는지 보고, 있으면 `docs/copy/`의 스토어 설명 기능 소개와 홍보글에 한 줄씩 더함. 스토어 설명에 버전별 변경은 쓰지 않음. 해가 바뀐 뒤 첫 release면 랜딩 푸터 연도도 고침(단계별 규칙) |
| 5 | 커밋 | create-commit. 버전, 노트, 문구를 한 커밋 `chore: <버전> 버전 올림과 릴리스 노트` |
| 6 | PR | create-pr로 base `main` Draft PR. 제목 `chore: <버전> 릴리스 (#이슈번호)`, hotfix는 `fix: ... (#이슈번호)` |
| 7 | 병합 | 사용자 지시 뒤 merge commit으로 `main`에 병합 |
| 8 | 태그 | `main`의 병합 커밋에 `v<버전>` 태그를 달고 push |
| 9 | 되합치기 | head `main`, base `develop` PR을 만들고 사용자 지시 뒤 merge commit으로 병합 |
| 10 | 패키지 | 태그 push로 `release.yml`이 zip과 노트 파일 본문의 GitHub Release를 만든다. 실행 결과, Release의 zip 첨부와 본문, `pages.yml` 랜딩 배포를 확인 |
| 11 | 스토어 | 사용자 지시 뒤 `main`에서 `publish-chrome.yml`, `publish-firefox.yml`을 실행. 웨일은 아래 [웨일 심사 요청](#웨일-심사-요청) 절차를 따름. 4단계에서 스토어 설명을 고쳤을 때만 `docs/copy/1-1-STORE-LISTING.md`를 사람이 설명란에 붙여 넣음. 입력, Secrets, 스토어 링크는 루트 `AGENTS.md`의 릴리스 절 |

## 단계별 규칙

- 버전은 `src/manifest.json`의 현재 값보다 커야 한다. 스토어는 같은 버전이나 낮은 버전을 다시 받지 않는다.
- 이전 버전으로 되돌릴 때도 이전 내용을 hotfix로 만들고 버전을 올려 다시 낸다.
- PR 본문의 스토어 영향에 버전 변경과 manifest 권한 변경을 적는다. `host_permissions`에 새 호스트가 생기면 "Chrome 정책상 새 권한 경고 대상. 업데이트 뒤 사용자가 승인할 때까지 확장이 꺼질 수 있음"을 함께 적는다.
- 해가 바뀐 뒤 첫 release에서 랜딩 푸터의 저작권 연도를 범위로 고친다. `landing/` 아래 페이지의 `© 2026 Nageune Lab`을 `© 2026–<올해> Nageune Lab`으로 바꾸고, 처음 공개한 해 2026은 그대로 둔다. 스크립트로 자동 갱신하지 않는다.
- 태그는 병합된 `main` 커밋을 확인한 뒤 단다.

```bash
git fetch origin refs/heads/main:refs/remotes/origin/main --tags
git log --oneline -1 origin/main          # 병합 커밋인지 확인
git tag -a v<버전> origin/main -m "v<버전>"
git push origin v<버전>
```

- 노트 파일이 없으면 `release.yml`이 Release를 만들지 않고 실패하고, `publish-firefox.yml`도 업로드 전에 실패한다. 태그를 옮기지 말고 노트를 `main`에 넣는 hotfix로 버전을 올려 다시 낸다.
- 태그 push 뒤 `gh run list --workflow release.yml --limit 1`, `gh release view v<버전> --json assets,body`로 Release와 `boj-performance-v<버전>.zip`, 본문을 확인한다.
- 게시 워크플로는 `main` 최신 커밋이 태그 `v<버전>`일 때만 통과한다. 되합치기는 `develop`만 바꾸므로 영향이 없다.

```bash
gh workflow run publish-chrome.yml --ref main -f version=<버전> -f confirm_publish=publish-chrome
gh workflow run publish-firefox.yml --ref main -f version=<버전> -f confirm_publish=publish-firefox
gh run list --workflow publish-chrome.yml --limit 1
```

### 웨일 심사 요청

스토어 배포 요청에 웨일이 포함되면 추가 확인 없이 Aside `--account u1`로 [웨일 업데이트 안내](https://developers.whale.naver.com/distribution/update/)에 따라 제출한다.

1. 웨일 스토어 개발자 화면의 `확장앱 관리`에서 BOJ Performance의 버전과 심사 상태를 확인한다. 제출할 버전이 이미 심사 중이거나 승인됐으면 다시 제출하지 않고 현재 상태를 보고한다.
2. BOJ Performance의 버전을 선택하고 `수정하기`를 누른다. `수정한 패키지 업로드`에서 GitHub Release의 `boj-performance-v<버전>.zip`을 올리고 앱 이름과 새 버전이 맞는지 확인한다.
3. 릴리스 노트에서 `### Internal` 절과 마크다운 기호를 뺀다. 공개할 내용을 `새로운 기능`에 평문으로 넣는다. 스토어 설명란은 그대로 둔다.
4. `리뷰 요청`을 누르고 `확인`을 선택한다. 대시보드에서 BOJ Performance의 새 버전과 `심사 중` 상태를 확인한 뒤 심사 요청 결과와 공개 여부를 구분해 보고한다.

### 랜딩만 배포할 때

`develop`의 변경이 확장(`src/`, manifest)을 바꾸지 않으면 release 없이 랜딩만 `main`에 넣는다. 버전, 노트, 태그, Release, 스토어 게시는 하지 않는다.

1. `git diff --stat origin/main origin/develop -- src/`가 비었는지 확인한다. 차이가 있으면 이 경로를 쓰지 않고 release를 낸다.
2. head `develop`, base `main` PR을 연다. 제목 `chore: 랜딩 배포 (<요지>) (#이슈번호)`, 본문에 `src/` 차이 없음, 버전 그대로, 스토어 영향 없음.
3. 사용자 지시 뒤 merge commit으로 병합하고 `pages.yml` 실행과 실제 사이트를 확인한다.
4. 순서 9의 되합치기를 한다.

### 자동화가 실패했을 때

- zip은 태그 커밋의 `src/`로 만든다. 작업 트리에 미커밋 변경이 있으면 섞이지 않게 임시 worktree에서 만든다. zip 최상위에 `manifest.json`이 있어야 하고 `.`으로 시작하는 파일은 뺀다. zip은 커밋하지 않는다.

```bash
git worktree add --detach /tmp/boj-performance-v<버전> v<버전>
(cd /tmp/boj-performance-v<버전>/src && zip -r "$OLDPWD/boj-performance-<버전>.zip" . -x '.*')
git worktree remove /tmp/boj-performance-v<버전>
unzip -l boj-performance-<버전>.zip | grep -E ' manifest.json$'
```

## 금지

- 병합, 태그, push, 되합치기는 사용자 지시가 있을 때만 한다. 이 스킬 호출만으로 승인된 것으로 보지 않는다.
- feature 브랜치에서 버전을 올리지 않는다.
- 랜딩만 배포한 `main` 커밋에 태그를 달거나 게시 워크플로를 실행하지 않는다.
- 태그를 `main` 밖의 커밋에 달거나, 이미 push한 태그를 옮기지 않는다.
- 게시 워크플로는 사용자 지시가 있을 때만 실행한다. 게시 요청 성공을 스토어 공개로 보고하지 않는다. 공개는 스토어 심사 뒤다.

## 완료 보고

버전, 브랜치, PR URL과 상태, 태그와 그 커밋, 되합치기 PR 상태, Release와 zip 확인 결과, 실행한 게시 워크플로와 결과, 남은 심사와 공개 확인 사항을 보고한다. 웨일이 배포 대상이면 대시보드에서 확인한 버전과 심사 상태도 적는다.
