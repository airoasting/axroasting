// 「루프 설정과 마무리」(l05)의 도식을 청사진 라인아트로 그린다. 이 페이지의 HTML만 부른다.
// 문구의 정본은 trial.js의 l05다. 여기서는 그 데이터를 읽어 모양만 바꾼다. 선과 색은 skill-blueprint.css, 배치는 work-blueprint.css에 있다.
// 그림 규칙은 skill-blueprint.js와 같다. 금색은 그림 묶음마다 한 곳이다.
(() => {
  const page = window.AX_PAGES?.l05;
  if (!page) return;
  const T = (v) => pageText(v);
  const P = (d, c = "") => `<path d="${d}"${c ? ` class="${c}"` : ""}/>`;
  const R = (x, y, w, h, c = "", r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""}${c ? ` class="${c}"` : ""}/>`;
  const C = (x, y, r, c = "") => `<circle cx="${x}" cy="${y}" r="${r}"${c ? ` class="${c}"` : ""}/>`;
  const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  const text = (x, y, w, k, s = 7) => P(rep(k, (i) => `M${x} ${y + i * s}h${(w * (i === k - 1 ? 0.6 : i % 2 ? 0.86 : 1)).toFixed(1)}`), "t");
  const ground = (x1 = 20, x2 = 160, y = 114) => P(`M${x1} ${y}H${x2}`, "m") + P(rep(Math.floor((x2 - x1) / 7), (i) => `M${x1 + 6 + i * 7} ${y}l-5 6`), "h");
  const sheet = (x, y, w, h, f = 10, c = "a") => P(`M${x} ${y}h${w - f}l${f} ${f}v${h - f}h${-w}Z`, c) + P(`M${x + w - f} ${y}v${f}h${f}`, "m");
  const tick = (x, y, c = "m") => P(`M${x} ${y}l3.500 4 7-8`, c);
  // 시계: h시 m분을 가리킨다
  const clock = (x, y, r, h, m, c = "a") => {
    const at = (deg, len) => `${(x + len * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(y - len * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
    return C(x, y, r, c) + P(rep(12, (i) => `M${at(i * 30, r - 5)}L${at(i * 30, r - 2.5)}`), "t") + P(`M${at((h % 12) * 30 + m / 2, r * 0.5)}L${x} ${y}L${at(m * 6, r * 0.72)}`) + C(x, y, 1.6, "dot");
  };
  const laptop = (x, y, w, h) => R(x, y, w, h, "a", 4) + R(x + 5, y + 5, w - 10, h - 10, "m", 1) + P(`M${x - 12} ${y + h}h${w + 24}l-5 8h${-(w + 14)}Z`, "a") + P(`M${x + w / 2 - 9} ${y + h + 3}h18`, "t");
  const folder = (x, y, w, h) => P(`M${x} ${y + h}v${-h}h${w * 0.36}l5 6h${w * 0.64 - 5}v${h - 6}Z`, "a") + P(`M${x} ${y + 13}h${w}`, "t");
  const lens = (x, y, r) => P(`M${x + r * 0.7} ${y + r * 0.7}l5 5`, "m") + `<g transform="translate(${x + r * 0.7 + 4} ${y + r * 0.7 + 4}) rotate(-45)">${R(-3.5, 0, 7, 22, "a", 3)}</g>` + C(x, y, r, "a") + C(x, y, r - 4, "m");
  const brief = (x, y) => sheet(x, y, 64, 84) + P(`M${x + 9} ${y + 12}h30`, "m") + rep(3, (i) => R(x + 9, y + 22 + i * 19, 12, 12, "m", 1) + text(x + 26, y + 24 + i * 19, 28, 2, 7));
  const svg = (body) => `<svg class="sb-art" viewBox="0 0 180 122" aria-hidden="true">${body}</svg>`;

  // 01 시작 방식: 대화, 내 컴퓨터(처음 예약할 때 고르는 방식이라 금색), 클라우드
  const ways = [
    R(30, 12, 120, 102, "a", 4) + P("M30 26h120", "m") + rep(3, (i) => C(39 + i * 8, 19, 2, "m")) + P("M78 36h60v20H92l-7 6v-6h-7Z", "m") + text(85, 43, 44, 2) + sheet(42, 68, 26, 32, 7) + text(47, 80, 15, 3, 6) + P("M78 74h44M78 82h52M78 90h26", "t") + P("M128 104v-10M123.500 98l4.500-4.500 4.500 4.500", "m") + ground(),
    laptop(38, 16, 88, 66) + text(50, 32, 40, 4, 9) + clock(118, 34, 20, 9, 0, "g") + folder(98, 74, 54, 40) + P("M106 96h26M106 103h18", "t") + ground(),
    P("M52 74a22 22 0 0 1 3-44 30 30 0 0 1 56-6 25 25 0 0 1 18 50Z", "a") + clock(90, 48, 18, 9, 0) + P("M90 74v16M52 74v16M128 74v16", "x") + [52, 90, 128].map((x) => R(x - 13, 90, 26, 24, "a", 2) + P(`M${x - 8} 98h16M${x - 8} 105h10`, "t")).join("") + ground(),
  ];
  // 02 종료 규칙: 통과, 두 번까지, 출구
  const exits = [
    sheet(52, 14, 76, 100) + P("M62 27h34", "m") + rep(4, (i) => R(62, 38 + i * 17, 11, 11, "m", 1) + tick(62.5, 43 + i * 17) + text(80, 41 + i * 17, 36, 2, 6)) + ground(),
    sheet(68, 38, 44, 58, 8) + text(76, 54, 27, 5) + P("M50 88A46 46 0 0 1 84 21.500M130 46A46 46 0 0 1 97 112") + P("M77 17.500l7.500 4-5 7M104 116l-7.500-4 5-7") + C(140, 28, 13, "g") + P("M136 25a4.300 4.300 0 1 1 7.500 3l-7.500 7h9", "") ,
    sheet(28, 20, 66, 94) + P("M37 32h30", "m") + text(37, 43, 46, 3) + P("M37 72h44M37 80h36", "x") + text(37, 92, 46, 2) + P("M100 76h32M126 70.500l6 5.500-6 5.500") + P("M138 114V36h24v78", "a") + P("M138 36l16 8v70", "m") + C(150, 80, 1.6, "m") + ground(),
  ];
  // 04 예약한 날의 시간 순서
  const day = [
    laptop(46, 28, 88, 62) + P("M82 46v26l22-13Z", "a") + ground(20, 160, 98),
    brief(58, 14) + ground(20, 160, 98),
    clock(90, 54, 40, 9, 0, "g") + ground(20, 160, 98),
    brief(46, 14) + lens(120, 60, 17) + ground(20, 160, 98),
  ];

  const list = (s) => (s.list ? `<ul class="doc-list">${s.list.map((t) => `<li>${T(t)}</li>`).join("")}</ul>` : "");
  const waysHtml = (s) => `<figure class="sb sb-ways"><ol>${s.cards.items.map(([k, t, d, , , facts], i) => `<li>${svg(ways[i])}<small>${T(k)}</small><h3>${T(t)}</h3><p>${T(d)}</p><dl>${facts.map(([a, b]) => `<dt>${T(a)}</dt><dd>${T(b)}</dd>`).join("")}</dl></li>`).join("")}</ol></figure>${list(s)}`;
  const exitsHtml = (s) => `<figure class="sb sb-ways sb-exits"><ol>${s.cards.items.map(([, t, d, ex], i) => `<li>${svg(exits[i])}<h3>${T(t)}</h3><p>${T(d)}</p><p class="ex"><b>샘플</b>${T(ex)}</p></li>`).join("")}</ol></figure>${list(s)}`;
  const dayHtml = (s) => `<figure class="sb sb-makes sb-day"><figcaption>${T(s.flow.label)}</figcaption><ol>${s.flow.items.map(([k, t, d], i) => `<li>${svg(day[i])}<small>${T(k)}</small><b>${T(t)}</b><span>${T(d)}</span></li>`).join("")}</ol></figure>`;

  // 공통 렌더러가 같은 내용을 두 번 그리지 않게 원래 키는 비운다. pageText가 site.js를 쓰므로 화면을 그릴 때 부른다
  const swap = (s, keys, draw) => { const data = { ...s }; keys.forEach((k) => delete s[k]); s.html = () => draw(data); };
  const [start, stop] = page.sections;
  swap(start, ["cards", "list"], waysHtml);
  swap(stop, ["cards", "list"], exitsHtml);
  swap(page.sections.find((s) => s.flow), ["flow"], dayHtml);
})();
