// 보리스 체르니의 에이전트 운영법. 이 페이지만의 데이터, 웹 화면, 슬라이드를 함께 둔다. 모양은 cherny.css에 있다.
(() => {
  const X = "https://x.com/bcherny/status/2135821781680509089";
  const photo = "https://avatars.githubusercontent.com/u/1761758?v=4&s=460";
  // [번호, 조언, 기능 이름, 하는 일과 이유, 단계 번호(0은 모든 단계), 우리 회사라면, 체르니의 평가, 견주어 볼 두 줄]
  const tips = [
    [1, "큰 과제를 통째로 맡깁니다", "프로젝트", "작업의 95%를 이렇게 합니다. 큰 과제를 주면 Claude가 여러 에이전트에게 일을 나눠 맡기고, 도움이 필요할 때만 사람을 찾습니다.", 4, "신제품 출시 준비처럼 여러 부서가 얽힌 과제에 씁니다. 업무 하나가 안정된 뒤에 시작합니다."],
    [2, "노트북을 닫아도 일은 계속됩니다", "클라우드", "거의 모든 작업을 인터넷 서버에서 실행합니다. 지켜보는 사람이 없어도 에이전트가 며칠씩 이어서 일합니다.", 4, "퇴근한 뒤에도 끝나야 하는 납기 점검이나 자료 수집에 씁니다."],
    [3, "일일이 승인하지 않습니다", "자동 모드", "에이전트가 하려는 행동을 허용할지 또 다른 Claude가 판단합니다. 사람의 승인을 기다리느라 멈추지 않습니다.", 4, "거래처 발송과 결제는 금지선(에이전트가 혼자 하면 안 되는 일)으로 적고, 사람이 승인합니다."],
    [4, "결과를 스스로 확인하게 합니다", "", "만든 것을 직접 열어 보고 눌러 볼 도구를 줍니다. 확인하는 방법은 문서로 적어 두고 매번 쓰게 합니다.", 5, "견적서라면 단가표와 합계를 대조하는 방법까지 적어 줍니다.", "체르니가 1년 전에도 지금도 중요하다고 꼽은 조언", [["확인 없이", "사람이 결과를 열어 보고 잘못을 찾아 알려 줍니다"], ["확인까지", "에이전트가 열어 보고 고친 뒤에 가져옵니다"]]],
    [5, "되풀이하는 일은 예약해 둡니다", "루틴", "오류 점검과 문서 갱신처럼 미루기 쉬운 관리 업무를 매주 맡깁니다. 챙기지 않아도 정해진 때에 실행됩니다.", 4, "월요일 아침 주간 보고 초안부터 예약합니다."],
    [6, "목표를 말하고 순서는 맡깁니다", "", "예전에는 할 일을 하나하나 알려 줘야 했습니다. 지금은 동료에게 부탁하듯 원하는 결과와 참고 자료를 말합니다.", 2, "“불량 원인 세 가지를 찾아 달라”처럼 결과를 말하고, 꼭 지킬 순서만 적습니다."],
    [7, "회사에서 쓰는 도구를 연결합니다", "", "메신저, 문서, 데이터 분석 도구를 늘 연결해 둡니다. 같은 자료를 읽어야 사람과 같은 맥락에서 판단하기 때문입니다.", 3, "그 업무에 필요한 도구만 골라 허락합니다. 실습에서는 공개 자료를 씁니다."],
    [8, "팀의 원칙을 문서로 남깁니다", "", "제품, 디자인, 보안의 원칙을 글로 적는 실험을 하고 있습니다. 에이전트가 짐작하지 않고 팀의 방식대로 일합니다.", 2, "할인 한도와 거래 기준처럼 머릿속에 있는 판단 기준을 직무기술서에 적습니다."],
    [9, "검토와 승인도 대부분 맡깁니다", "", "Anthropic에서는 코드 검토와 오류 수정, 승인을 대부분 Claude가 합니다. 사람의 부담이 줄고 품질도 좋아졌다고 합니다.", 5, "계약서 1차 검토는 검수 에이전트에게 맡기고, 최종 승인은 사람이 합니다."],
    [10, "숫자로 목표를 줍니다", "", "“화면이 0.5초 안에 열리게”처럼 숫자로 말합니다. 에이전트는 목표에 닿을 때까지 재고 고칩니다.", 6, "“보고서 작성 시간을 절반으로”처럼 잴 수 있는 목표를 90일 계획에 적습니다."],
    [11, "설명은 영상과 화면으로 받습니다", "", "복잡한 시스템은 에이전트가 만든 영상과 화면으로 큰 그림부터 잡습니다. 동료와 설계를 논의할 때도 씁니다.", 0, "두꺼운 분석 결과는 임원 회의에서 볼 한 장으로 받습니다."],
    [12, "어려워 보이는 일을 맡깁니다", "", "모델은 좋아졌는데 요청은 예전 크기에 머물기 쉽습니다. 생각보다 더 크게 부탁합니다. 아직 안 되면 한두 달 뒤에 다시 시도합니다.", 1, "고객 불만에 답하는 일이 안정되면 원인 분석까지 맡깁니다.", "체르니가 보기에 사람들이 가장 못 지키는 조언", [["작은 요청", "오류 하나를 고쳐 달라"], ["큰 요청", "들어오는 의견을 살펴 오류를 모두 고치고 확인해 달라"]]],
  ];
  // 두 개씩 쌓는 작은 상자의 설명. 슬라이드에서는 글자를 키우려고 한 줄로 줄인다.
  const short = { 5: "미루기 쉬운 관리 업무를 매주 맡깁니다.", 6: "동료에게 부탁하듯 원하는 결과를 말합니다.", 10: "“화면이 0.5초 안에 열리게”처럼 말합니다.", 11: "에이전트가 만든 영상으로 큰 그림부터 잡습니다." };
  // [제목, 목차 이름, 도입 문장, 요약 제목, 요약 설명, 조언 번호, 크게 놓을 번호]
  const groups = [
    ["크게 맡기고 지켜보지 않습니다", "크게 맡기기", "예전에는 여러 창을 오가며 에이전트를 챙겼습니다. 지금은 사람이 붙어 있는 시간부터 줄입니다.", "크게 맡깁니다", "과제를 통째로 주고, 매번 승인하지 않습니다.", [1, 2, 3]],
    ["확인도 반복도 에이전트에게 맡깁니다", "확인 맡기기", "결과를 스스로 확인하고, 정해진 때에 되풀이하고, 일의 순서도 스스로 정하게 합니다.", "확인까지 맡깁니다", "목표만 말하면 스스로 확인하고 되풀이하게 합니다.", [4, 5, 6], 4],
    ["도구와 기준을 주고 검토까지 맡깁니다", "도구, 기준", "“Claude가 이 일을 더 잘하려면 어떤 맥락이 필요했을까?” 체르니가 스스로 묻는 말입니다.", "도구와 기준을 줍니다", "자료와 원칙을 알려 주고, 검토까지 맡깁니다.", [7, 8, 9]],
    ["맡기는 일의 수준을 높입니다", "수준 높이기", "목표를 숫자로 말하고, 복잡한 내용은 설명을 받아 가며 더 어려운 일을 부탁합니다.", "수준을 높입니다", "숫자로 목표를 주고, 더 어려운 일을 시도합니다.", [10, 11, 12], 12],
  ];
  const outputs = [
    [1, "맡길 업무 하나", "맡길 업무를 고릅니다"], [2, "직무기술서", "판단 기준을 글로 옮깁니다"], [3, "스킬", "일하는 방법을 파일로 만듭니다"], [4, "수습 일지", "실행하고 결과를 기록합니다"], [5, "검수 에이전트", "결과를 검수하게 합니다"], [6, "운영 계획서", "맡기는 범위를 넓힙니다"], [0, "단계별 산출물", "어느 단계에서나 씁니다"],
  ];
  const facts = [
    ["태어난 곳", "우크라이나. 오데사에 살다가 1995년 가족과 미국으로 이주"],
    ["대학", "UC 샌디에이고에서 경제학을 공부하다 창업하려고 중퇴"],
    ["쓴 책", "프로그래밍 책 「Programming TypeScript」"],
  ];
  const career = [
    ["창업", "18세에 첫 회사"],
    ["헤지펀드", "작은 회사들을 거쳐 입사"],
    ["Meta", "7년 가까이, 수석 엔지니어"],
    ["Anthropic", "2024년 합류, Claude Code 개발"],
    ["지금", "애플리케이션 총괄"],
  ];
  const order = [
    [5, "주간 업무도 첫 주에는 매일 시험 실행하며 제때 멈추는지 확인합니다."],
    [2, "컴퓨터가 꺼져 실행을 놓친 날이 있을 때 더합니다."],
    [3, "승인을 기다리느라 자주 멈출 때, 금지선을 확인하고 더합니다."],
    [1, "업무 하나가 검증을 통과한 뒤에 더합니다."],
  ];
  // [할 일, 적는 예]
  const checks = [
    ["매주 되풀이되는 업무를 하나 적습니다.", "월요일 아침 주간 보고 초안"],
    ["사람이 반드시 승인할 행동을 금지선 한 줄로 적습니다.", "임원에게 보내기 전에는 팀장이 승인한다"],
    ["결과가 맞는지 확인할 방법을 한 줄로 적습니다.", "보고서의 매출 합계를 원본 표와 대조한다"],
  ];
  const mistakes = [
    ["열두 가지를 첫날부터 모두 따라 합니다", "업무 하나를 일주일 안정시킨 뒤에 더합니다."],
    ["자동 모드면 금지선이 필요 없다고 여깁니다", "하면 안 되는 일은 사람이 먼저 정합니다."],
    ["체르니의 방법을 그대로 옮깁니다", "그의 사례는 대부분 코드 작업입니다. 업무의 위험에 맞춰 확인할 지점을 정합니다."],
  ];
  const sources = [
    ["This is how I use Claude Code today", "Boris Cherny, X", "2026-12-24", X, "본인이 이어 쓴 글 14개를 모두 읽고 요약했습니다. 열두 가지 조언의 출처입니다. 「우리 회사라면」은 이 과정에서 붙인 예시입니다."],
    ["Meet the miso-making engineer behind Anthropic's biggest hit", "CNN, Lisa Eadicicco", "2026-11-15", "https://keyt.com/news/money-and-business/cnn-business-consumer/2026/11/15/meet-the-miso-making-engineer-behind-anthropics-biggest-hit/", "KEYT에 실린 CNN 기사입니다. 직함(head of applications), 합류 시기, Meta 근무 기간, Claude Code의 시작을 확인했습니다."],
    ["Boris Cherny (Creator of Claude Code) On How His Career Grew", "The Peterman Pod, Ryan Peterman", "2025-12-15", "https://www.developing.dev/p/boris-cherny-creator-of-claude-code", "전공과 중퇴, 첫 창업, 헤지펀드, Meta에서의 승진을 본인 발언으로 확인했습니다."],
    ["Building Claude Code with Boris Cherny", "The Pragmatic Engineer, Gergely Orosz", "2026-03-04", "https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny", "Meta 직급과 저서를 확인했습니다. Meta 근무 기간은 5년으로 적혀 있어, LinkedIn을 근거로 든 CNN 기사를 따랐습니다."],
    ["Claude Code creator Borys Chernyi said he was born in Ukraine and emigrated to the United States in 1995", "dev.ua, Valentyn Shnaider", "2026-02-20", "https://dev.ua/en/news/tvorets-claude-code-borys-chernyi-rozpoviv-shcho-narodyvsia-v-ukraini-i-emihruvav-do-ssha-u-1995-rotsi-1771602015", "출생지, 이주 시기, 대학 이름을 확인했습니다. 이 기사는 졸업했다고 적었지만 본인은 중퇴했다고 말해 본인 발언을 따랐습니다."],
    ["Schedule recurring tasks in Claude Cowork", "Anthropic, Claude Help Center", "2026-12", "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork", "컴퓨터가 꺼져 있을 때의 예약 실행 조건을 확인했습니다."],
  ];

  const T = (s) => pageText(s);
  const tip = (n) => tips[n - 1];
  const stageName = (n) => (n ? `<small>${n}단계</small>${stagePills[n]}` : "모든 단계");
  // 슬라이드에서는 누를 수 없으므로 링크 대신 표시만 한다.
  const pill = (n, web, out) => web
    ? `<a class="ch-pill s${n}" href="${pageHref(n ? stageMenus[n][1][0] : "loops")}">${stageName(n)}<i aria-hidden="true"></i>${out ? `<em aria-hidden="true">${T(out)}</em>` : ""}</a>`
    : `<span class="ch-pill s${n}">${stageName(n)}</span>`;

  // 슬라이드의 요약. 웹은 공통 핵심 요약(summary)을 쓴다.
  const summary = () => `<div class="ch ch-sum"><p class="ch-take">지켜보는 시간을 줄이고, 확인과 반복을 에이전트에게 맡깁니다.</p>
    <ol>${groups.map(([, , , h, t, nos]) => `<li><div><small>조언 ${nos[0]}~${nos[2]}</small><b>${T(h)}</b><span>${T(t)}</span></div><ul>${nos.map((n) => `<li><i>${n}</i>${T(tip(n)[1])}</li>`).join("")}</ul></li>`).join("")}</ol></div>`;

  const person = () => `<div class="ch ch-who"><figure><img src="${photo}" alt="보리스 체르니" width="460" height="460"><figcaption><a href="https://github.com/bcherny" target="_blank" rel="noopener">사진: GitHub 프로필</a></figcaption></figure>
    <div class="ch-bio"><p class="ch-name"><b>보리스 체르니</b><span>Boris Cherny</span></p>
    <p class="ch-line">작은 실험이 Claude Code가 됐습니다.</p>
    <p class="ch-say">Anthropic에 합류한 뒤, Claude가 자기 컴퓨터를 직접 쓸 수 있게 하는 작은 도구를 혼자 만들어 본 것이 시작이었습니다.</p>
    <dl>${facts.map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${T(b)}</dd></div>`).join("")}</dl></div>
    <ol class="ch-career" aria-label="커리어">${career.map(([a, b]) => `<li><small>${T(a)}</small><b>${T(b)}</b></li>`).join("")}</ol></div>`;

  const card = (n, web, big) => {
    const [no, h, name, body, step, use, note, pair] = tip(n);
    return `<article class="${big ? "big" : ""}" ${web ? `id="tip-${no}"` : ""}><div class="ch-top"><span class="ch-no">${no}</span>${pill(step, web)}</div>
      ${note ? `<p class="ch-note">${T(note)}</p>` : ""}<h3>${T(h)}${name ? `<small>Claude 기능: ${T(name)}</small>` : ""}</h3><p>${T((!web && short[no]) || body)}</p>${pair ? `<dl class="ch-pair">${pair.map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${T(b)}</dd></div>`).join("")}</dl>` : ""}<div class="ch-use"><b>우리 회사라면</b><p>${T(use)}</p></div></article>`;
  };
  const tipset = (k, web) => {
    const [, , , , , nos, big] = groups[k];
    return `<div class="ch ch-tips${big ? (nos[0] === big ? " lead-l" : " lead-r") : ""}">${nos.map((n) => card(n, web, n === big)).join("")}</div>`;
  };

  // 왼쪽 조언 12개와 오른쪽 단계를 선으로 잇는다. 두 열의 높이가 같아 선의 끝을 계산으로 맞춘다.
  const map = (web) => {
    const N = tips.length, M = outputs.length;
    const lines = tips.map(([, , , , step], i) => {
      const a = (i + 0.5) * M, b = (outputs.findIndex((o) => o[0] === step) + 0.5) * N;
      return `<path class="ln s${step}" d="M0 ${a}C50 ${a} 50 ${b} 100 ${b}"/>`;
    }).join("");
    return `<div class="ch ch-map"><div class="ch-cap"><b>체르니의 조언</b><b>우리 과정의 단계와 산출물</b></div><div class="ch-link">
      <ol>${tips.map(([no, h, name, , step]) => `<li class="s${step}"><b>${no}</b><span>${T(h)}${name ? `<small>${T(name)}</small>` : ""}</span><em class="sr-only">${step ? `${step}단계 ${stagePills[step]}` : "모든 단계"}</em></li>`).join("")}</ol>
      <svg viewBox="0 0 100 ${N * M}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      <ul>${outputs.map(([step, out, gloss]) => `<li class="s${step}">${pill(step, web, out)}<span>${T(out)}<em>조언 ${tips.filter((t) => t[4] === step).map((t) => t[0]).join(", ")}</em><small>${T(gloss)}</small></span></li>`).join("")}</ul></div></div>`;
  };

  const last = `업무 하나, 금지선 한 줄, <span>확인 방법 한 줄이면</span> <span>시작할 수 있습니다.</span>`;
  const flow = () => `<ol class="ch-flow"><li class="first"><small>실행 전에 갖출 것</small><b><span>업무, 판단 기준,</span> <span>금지선, 확인 방법</span></b><p>업무는 1단계, 기준과 금지선은 2단계, 확인 방법은 5단계에서 다룹니다.</p></li>${order.map(([n, t], k) => `<li><small>${["첫째", "둘째", "셋째", "넷째"][k]}<i>조언 ${n}</i></small><b>${T(tip(n)[1])}</b><p>${T(t)}</p></li>`).join("")}</ol>`;
  const wrong = () => `<section class="wrong"><h3>흔한 실수</h3><dl>${mistakes.map(([a, b]) => `<div><dt><i>실수</i><span>${T(a)}</span></dt><dd><i>바로잡기</i><span>${T(b)}</span></dd></div>`).join("")}</dl></section>`;
  const start = (web) => `<div class="ch ch-start">${flow()}${web ? "" : wrong()}</div>`;

  const whoH = "자기 일도 대부분 에이전트에게 맡깁니다", mapH = "열두 가지는 6단계의 어디에 해당할까요?", mapP = "네 가지가 실행에 몰려 있습니다. 실행을 넓히기 전에 업무, 판단 기준, 금지선, 확인 방법부터 갖춥니다.";
  const startH = "우리 회사에서는 하나부터 시작합니다", startP = "준비를 마친 뒤 실행 방식을 하나씩 더합니다. 이 순서는 체르니의 글이 아니라 이 과정에서 정한 것입니다.";
  const lead = "Claude Code를 만든 사람이 에이전트에게 일을 맡기는 방법입니다.";
  const coverLead = "Claude Code를 만든 사람은 작업의 95%를 큰 과제로 맡기고, 에이전트가 도움을 청할 때만 들여다봅니다.";

  // 슬라이드는 웹 절을 복제하지 않고 1280×720 판에 맞춰 따로 만든다.
  const deckSlides = () => {
    const make = (cls, html) => Object.assign(document.createElement("section"), { className: "pd chd " + cls, innerHTML: html });
    const page = (cls, h, p, body) => make(cls, `<div class="chd-head"><h2>${T(h)}</h2>${p ? `<p>${T(p)}</p>` : ""}</div><div class="chd-body">${body}</div><div class="chd-foot"><span>AX Roasting · axroasting.com</span><span class="pd-no"></span></div>`);
    return [
      make("chd-cover", `<div><small>준비</small><h2>보리스 체르니의<br>에이전트 운영법</h2><p>${T(coverLead)}</p><span>출처: Boris Cherny, X, 2026년 12월 24일<br>AX Roasting · axroasting.com</span></div><img src="${photo}" alt="보리스 체르니">`),
      page("chd-sum", "핵심 요약", "", summary()),
      page("chd-who", whoH, "", person()),
      ...groups.map(([h, , p], k) => page("chd-tips", h, p, tipset(k, false))),
      page("chd-map", mapH, mapP, map(false)),
      page("chd-start", startH, startP, start(false)),
      make("chd-last", `<div><small>실행 점검표</small><ol>${checks.map(([t, eg], k) => `<li><i>${k + 1}</i><span>${T(t)}<em>예: ${T(eg)}</em></span></li>`).join("")}</ol></div><p>${last}</p><span>AX Roasting · axroasting.com</span>`),
    ];
  };

  window.AX_PAGES = window.AX_PAGES || {};
  window.AX_PAGES.cherny = {
    id: "cherny",
    stage: -1,
    tag: "읽을거리",
    design: ["권한", "루프"],
    title: "보리스 체르니의 에이전트 운영법",
    lead,
    deckSlides,
    // 요약, 점검표, 실수, 근거 자료는 다른 페이지와 같은 공통 부품으로 그린다.
    summary: groups.map(([, , , h, t, nos]) => `${h}. ${t} (조언 ${nos[0]}~${nos[2]})`),
    sections: [
      { h: whoH, toc: "인물", html: person },
      ...groups.map(([h, toc, p], k) => ({ h, toc, p, html: () => tipset(k, true) })),
      { h: mapH, toc: "6단계", p: mapP, html: () => map(true) },
      { h: startH, toc: "시작", p: startP, html: () => start(true), link: { label: "맡길 업무 찾기", href: "#p/find" } },
    ],
    checklist: checks.map(([t, eg]) => `${t} 예: ${eg}`),
    mistakes: mistakes.map(([a, b]) => [a + ".", b]),
    sources: sources.map(([t, by, date, url, note]) => ({ t, by, date, url, note })),
  };
})();
