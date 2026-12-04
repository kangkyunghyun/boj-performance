// 결과 표 위에 카드 두 개를 넣는다. 카드는 스켈레톤으로 시작
function injectGraphContainer(dark) {
  // 테이블 위에 삽입. 자리가 없으면 넣지 않음
  const target = document.querySelector(".table-responsive");
  if (!target) return null;
  const container = document.createElement("div");
  container.id = "boj-performance-graph-container";
  target.parentNode.insertBefore(container, target);

  container.classList.toggle("boj-graph-dark", dark);

  const chartsRow = document.createElement("div");
  chartsRow.className = "charts-row";

  const timeCard = createCardElement("실행 시간", "time-card");
  const memoryCard = createCardElement("메모리", "memory-card");

  chartsRow.appendChild(timeCard);
  chartsRow.appendChild(memoryCard);
  container.appendChild(chartsRow);

  return { timeCard, memoryCard };
}

// 개별 카드 요소 생성. 결과가 오기 전까지 스켈레톤(화면 낭독기에는 "분석 중...")
function createCardElement(title, id) {
  const card = document.createElement("div");
  card.className = "card";
  card.id = id;
  card.innerHTML = `
    <div class="card-header">
        <div class="card-title">${title}</div>
        <div class="stat-area" aria-live="polite" aria-busy="true">
            <div class="skeleton skeleton-big" aria-hidden="true"></div>
            <div class="skeleton skeleton-sub" aria-hidden="true"></div>
            <span class="visually-hidden">분석 중...</span>
        </div>
    </div>
    <div class="canvas-wrapper"><div class="skeleton skeleton-chart" aria-hidden="true"></div></div>
  `;
  return card;
}

// 표본을 하나도 받지 못했을 때
function updateCardError(card) {
  const statArea = card.querySelector(".stat-area");
  statArea.removeAttribute("aria-busy");
  statArea.innerHTML = `<div class="card-stat-sub" style="color:red">데이터 부족</div>`;
  card.querySelector(".canvas-wrapper").innerHTML = "";
}
