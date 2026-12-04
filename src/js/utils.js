function getLoginId() {
  const user = document.querySelector(".loginbar .username");
  return user ? user.innerText.trim() : null;
}

// 언어 필터 값의 언어 이름. 모든 언어나 못 찾으면 null
function getLanguageName(langId) {
  if (!langId || langId === "-1") return null;

  // 주소에서 온 값이라 선택자에 넣지 않고 비교만 함
  const options = document.querySelectorAll(
    'select[name="language_id"] option',
  );
  for (const option of options) {
    if (option.value === langId) return option.innerText.trim();
  }
  return null;
}

function isDarkMode() {
  // boj-extended 테마 설정('dark' | 'light')이 먼저, 없으면 OS 설정
  const extendedTheme = localStorage.getItem("boj-extended-theme");
  if (extendedTheme === "dark") return true;
  if (extendedTheme === "light") return false;

  return (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}
