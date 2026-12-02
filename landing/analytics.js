// 랜딩 방문 통계(GA4). 확장 프로그램에는 넣지 않는다. 처리방침 2·6·7·8번과 맞춘다.
// 스토어 링크 클릭은 이벤트로 남긴다. 링크가 여러 곳에 있어 문서에 위임 하나로 받는다.
(function () {
  const MEASUREMENT_ID = "G-00N6X7MDE4";
  const STORE_EVENTS = {
    "chromewebstore.google.com": "click_chrome_store",
    "addons.mozilla.org": "click_firefox_store",
    "store.whale.naver.com": "click_whale_store",
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID);

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    const name = link && STORE_EVENTS[link.hostname];
    if (name) gtag("event", name);
  });
})();
