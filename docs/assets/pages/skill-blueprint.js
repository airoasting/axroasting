// 「에이전트 직무기술서 고도화와 스킬 생성」(l02)의 도식을 청사진 라인아트로 그린다. 이 페이지의 HTML만 부른다.
// 문구의 정본은 hire.js의 l02다. 여기서는 그 데이터를 읽어 모양만 바꾼다. 색과 배치는 skill-blueprint.css에 있다.
// 그림 규칙은 머리 그림(_ops/heads.mjs)과 같다. 반듯한 선, 굵은 선·가는 선·잔선, 바닥선의 빗금, 금색은 그림 묶음마다 한 곳, 그림 안의 글자는 번호뿐이다.
(() => {
  const page = window.AX_PAGES?.l02;
  if (!page) return;
  const T = (v) => pageText(v);
  const P = (d, c = "") => `<path d="${d}"${c ? ` class="${c}"` : ""}/>`;
  const R = (x, y, w, h, c = "", r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""}${c ? ` class="${c}"` : ""}/>`;
  const C = (x, y, r, c = "") => `<circle cx="${x}" cy="${y}" r="${r}"${c ? ` class="${c}"` : ""}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  const text = (x, y, w, k, s = 7) => P(rep(k, (i) => `M${x} ${y + i * s}h${(w * (i === k - 1 ? 0.6 : i % 2 ? 0.86 : 1)).toFixed(1)}`), "t");
  const ground = (x1, x2, y) => P(`M${x1} ${y}H${x2}`, "m") + P(rep(Math.floor((x2 - x1) / 7), (i) => `M${x1 + 6 + i * 7} ${y}l-5 6`), "h");
  // 귀가 접힌 종이
  const sheet = (x, y, w, h, f = 10, c = "a") => P(`M${x} ${y}h${w - f}l${f} ${f}v${h - f}h${-w}Z`, c) + P(`M${x + w - f} ${y}v${f}h${f}`, "m");
  const pencil = (x, y, a, l = 58) => G(`translate(${x} ${y}) rotate(${a})`, P(`M0 0L-5-13V${-l}H5V-13Z`, "a") + P("M-5-13Q-2.500-10 0-13T5-13M-1.600-4.500L0 0 1.600-4.500", "m") + P(`M-1.700-14V${-l}M1.700-14V${-l}`, "t") + P(`M-5 ${-l}v-9q5-5 10 0v9`, "a"));
  const lens = (x, y, r) => P(`M${x + r * 0.7} ${y + r * 0.7}l5 5`, "m") + G(`translate(${x + r * 0.7 + 4} ${y + r * 0.7 + 4}) rotate(-45)`, R(-3.5, 0, 7, 24, "a", 3) + P("M0 5v14", "t")) + C(x, y, r, "a") + C(x, y, r - 4, "m") + P(`M${x - r + 8} ${y + 1}a${r - 8} ${r - 8} 0 0 1 ${r - 9} ${9 - r}`, "t");
  const tick = (x, y, c = "") => P(`M${x} ${y}l3.500 4 7-8`, c);
  // 직무기술서: 여덟 칸 가운데 blank는 점선(못 정한 칸), gold는 금색 칸
  const form = (x, y, w, h, blank = [], gold = -1) => {
    const cw = (w - 24) / 2, ch = (h - 40) / 4;
    return sheet(x, y, w, h) + P(`M${x + 9} ${y + 10}h${w * 0.4}`, "t") + P(`M${x + 9} ${y + 17}h${w - 18}`, "m") + rep(8, (i) => {
      const a = x + 9 + (i % 2) * (cw + 6), b = y + 23 + Math.floor(i / 2) * (ch + 3), empty = blank.includes(i);
      return R(+a.toFixed(1), +b.toFixed(1), +cw.toFixed(1), +ch.toFixed(1), i === gold ? "g" : empty ? "x" : "m", 1) + C(+(a + 6).toFixed(1), +(b + 6).toFixed(1), 2.6, "m") + (empty ? "" : P(`M${(a + 12).toFixed(1)} ${(b + 6).toFixed(1)}h${(cw * 0.4).toFixed(1)}M${(a + 4).toFixed(1)} ${(b + ch - 5).toFixed(1)}h${(cw - 10).toFixed(1)}`, "t"));
    });
  };
  // 스킬 폴더: 위로 SKILL.md가 나와 있다. gold면 표지가 금색이다
  const folder = (x, y, w, h, gold) => P(`M${x} ${y + 12}v-10h${w * 0.32}l7 10h${w * 0.55}v${h - 12}h${-(w * 0.87 + 7)}Z`, "a") + sheet(x + 14, y - 16, w * 0.62, h * 0.8, 9) + P(`M${x + 21} ${y - 7}h5m3 0h5m3 0h5M${x + 21} ${y - 1}h5m3 0h5`, "m") + text(x + 21, y + 8, w * 0.46, 3, 6) + P(`M${x} ${y + h}V${y + 26}h${w * 0.5}l8-9h${w * 0.5}l-6 ${h - 17}Z`, gold ? "a g" : "a") + G(`translate(${x + w * 0.5} ${y + h * 0.68})`, R(-9, -9, 18, 18, "m", 2) + R(-5, -5, 10, 10, "m", 1) + P("M-5-9v-5M0-9v-5M5-9v-5M-5 9v5M0 9v5M5 9v5M-9-5h-5M-9 0h-5M-9 5h-5M9-5h5M9 0h5M9 5h5", "t"));
  const screen = (x, y, w, h) => R(x, y, w, h, "a", 4) + P(`M${x} ${y + 12}h${w}`, "m") + rep(3, (i) => C(x + 8 + i * 7, y + 6, 1.8, "m"));
  const svg = (w, h, body, cls = "") => `<svg class="sb-art${cls ? " " + cls : ""}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

  // 06 만드는 순서: 다섯 장면
  const makes = [
    sheet(60, 12, 72, 92) + sheet(48, 22, 72, 92) + P("M57 34h26", "t") + rep(6, (i) => R(57 + (i % 2) * 28, 42 + Math.floor(i / 2) * 21, 25, 17, "m", 1)) + ground(20, 160, 114),
    screen(28, 14, 124, 100) + P("M38 36h62v18H50l-6 6v-6h-6Z", "m") + P("M45 43h46M45 48h30", "t") + R(38, 70, 104, 34, "m", 3) + sheet(46, 75, 20, 24, 6) + P("M50 85h11M50 90h11M74 80h44M74 87h52M74 94h22", "t") + P("M130 98v-9M126 93l4-4 4 4", "m") + ground(20, 160, 114),
    sheet(54, 8, 72, 74) + P("M63 20h6m3 0h6m3 0h6M63 27h6m3 0h6", "m") + text(63, 38, 50, 3) + P("M34 84v30h112V84h-34l-6 12H74l-6-12Z", "a") + P("M90 58v26M82 77l8 8 8-8", "m") + ground(20, 160, 114),
    P("M40 40l20-20h84v60H60L40 60Z", "a") + C(56, 50, 4.5, "m") + P("M51.500 50Q30 44 24 62T32 92", "m") + P("M72 36h54M72 64h44", "t") + P("M72 44h40", "m") + tick(72, 54, "m") + P("M88 54h38", "t") + lens(122, 76, 17) + ground(20, 160, 114),
    P("M56 60a20 20 0 0 1 2-40 28 28 0 0 1 52-5 23 23 0 0 1 17 45Z", "a") + P("M62 52h54", "t") + sheet(70, 62, 40, 52, 8) + P("M77 72h5m3 0h5", "m") + text(77, 80, 26, 4) + P("M90 56V32M82 40l8-8 8 8", "m") + ground(20, 160, 114),
  ];
  const steps = (f, art, cls, h) => `<figure class="sb ${cls}"><figcaption>${T(f.label)}</figcaption><ol>${f.items.map(([k, t, d], i) => `<li${(f.muted || []).includes(i) ? ' class="next"' : ""}>${svg(180, h, art[i])}<small>${T(k)}</small><b>${T(t)}</b><span>${T(d)}</span></li>`).join("")}</ol>${f.note ? `<p>${T(f.note)}</p>` : ""}</figure>`;

  // 02 빈칸 채우기: 입력 자료(2)가 직무기술서(1)를 거쳐 결과물(3)이 되는 한 장의 도면
  const mark = (x, y, n) => `<g class="no">${C(x, y, 11)}<text x="${x}" y="${y + 4.5}" text-anchor="middle">${n}</text></g>`;
  const blanks = (c) => {
    const art = sheet(18, 38, 70, 88) + sheet(28, 28, 70, 88) + P("M38 44h30", "m") + text(38, 54, 48, 4) + P("M38 104V92h7v12M50 104V86h7v18M62 104V95h7v9M34 104h42", "m") +
      P("M106 72h24M123 67l7 5-7 5", "m") + form(140, 14, 150, 210, [], 5) + pencil(246, 148, 40, 66) +
      P("M300 178h24M317 173l7 5-7 5", "m") + sheet(334, 128, 82, 106) + P("M345 143h34", "m") + rep(3, (i) => R(345, 153 + i * 25, 12, 12, "m", 1) + text(362, 155 + i * 25, 42, 3, 5)) +
      P("M334 246v10M416 246v10M334 251h82M331 254l6-6M413 254l6-6", "t") + ground(126, 304, 224) +
      mark(28, 28, 2) + mark(290, 14, 1) + mark(334, 128, 3);
    return `<figure class="sb sb-blanks"><figcaption>${T(c.label)}</figcaption><div>${svg(434, 262, art)}<ol>${c.items.map(([k, t, d, ex]) => `<li><i>${T(k)}</i><h3>${T(t)}</h3><p>${T(d)}</p><p class="ex"><b>가상 사례</b>${T(ex)}</p></li>`).join("")}</ol></div></figure>`;
  };

  // 03 기준 고치기: 줄마다 판정하는 도구를 그린다
  const tools = [
    C(36, 28, 21, "a") + C(36, 28, 17, "m") + P("M36 28V16M36 28l9 5", "m") + P(rep(12, (i) => { const a = (i * Math.PI) / 6; return `M${(36 + 14 * Math.cos(a)).toFixed(1)} ${(28 + 14 * Math.sin(a)).toFixed(1)}L${(36 + 17 * Math.cos(a)).toFixed(1)} ${(28 + 17 * Math.sin(a)).toFixed(1)}`; }), "t"),
    sheet(6, 8, 27, 40, 7) + text(11, 20, 17, 4, 6) + sheet(39, 8, 27, 40, 7) + text(44, 20, 17, 4, 6) + P("M29 26h14M29 32h14", "m"),
    G("translate(36 28) rotate(-32)", R(-27, -8, 30, 16, "a", 8) + R(-22, -3.5, 20, 7, "m", 3.5) + R(-3, -8, 30, 16, "a", 8) + R(2, -3.5, 20, 7, "m", 3.5)),
    R(12, 6, 32, 38, "x", 1) + sheet(24, 13, 34, 38, 8) + text(30, 25, 22, 4, 6),
    P("M20 18V5h32v13", "a") + R(10, 18, 52, 20, "a", 3) + C(54, 24, 1.8, "m") + P("M20 32h32v18H20Z", "a") + P("M25 38h22M25 43h14", "t"),
  ];
  const measure = (p) => `<figure class="sb sb-measure"><div class="hd" aria-hidden="true"><b>${T(p.head[0])}</b><b>${T(p.head[1])}</b><b>${T(p.head[2])}</b></div><ol>${p.rows.map(([a, b, c], i) => `<li><del>${T(a)}</del><b>${T(b)}</b><span>${svg(72, 56, tools[i])}${T(c)}</span></li>`).join("")}</ol></figure>`;

  // 04 스킬 파일: 작성 규칙
  const rules = (c) => `<figure class="sb sb-rules"><figcaption>${T(c.label)}</figcaption><ol>${c.items.map(([k, t, d, ex]) => `<li><h3>${T(t)}${k === t ? "" : `<code>${T(k)}</code>`}</h3><p>${T(d)}</p><p class="ex">${T(ex)}</p></li>`).join("")}</ol></figure>`;

  // 05 옮길 위치: 왼쪽 직무기술서의 칸에서 오른쪽 SKILL.md의 위치로 선을 긋는다
  const transfer = (f) => {
    const hd = f.label.split(" · ");
    return `<figure class="sb sb-move"><div class="hd"><b>${svg(60, 66, sheet(5, 3, 48, 60) + P("M12 12h20", "t") + rep(6, (i) => R(12 + (i % 2) * 18, 20 + Math.floor(i / 2) * 13, 15, 10, "m", 1)))}${T(hd[1])}</b><i></i><b>${svg(66, 66, P("M4 24v-9h18l5 9h34v39H4Z", "a") + sheet(14, 5, 36, 40, 8) + text(20, 14, 22, 3, 6) + P("M4 63V32h28l5-6h27l-4 37Z", "a"))}<span>${T(hd[0])}<code>${T(f.name)}</code></span></b><b>${T(hd[2])}</b></div>${f.zones.map((z) => `<div class="zone"><h3>${T(z.zone)}</h3><ol>${z.rows.map(([to, from, check]) => `<li><span class="from">${T(from)}</span><i aria-hidden="true"></i><b class="to">${T(to)}</b><span class="ck">${T(check)}</span></li>`).join("")}</ol></div>`).join("")}</figure>`;
  };

  // 데이터에 있는 도식을 위의 그림으로 바꾼다. 공통 렌더러가 같은 도식을 두 번 그리지 않게 원래 키는 비운다. pageText가 site.js를 쓰므로 화면을 그릴 때 부른다
  const swap = (s, keys, draw) => { const data = { ...s }; keys.forEach((k) => delete s[k]); s.html = () => draw(data); };
  page.sections.forEach((s) => {
    if (s.flow) swap(s, ["flow"], (x) => steps(x.flow, makes, "sb-makes", 122));
    else if (s.cards?.rules) swap(s, ["cards"], (x) => rules(x.cards));
    else if (s.cards) swap(s, ["cards"], (x) => blanks(x.cards));
    else if (s.pairs) swap(s, ["pairs"], (x) => measure(x.pairs));
    else if (s.file) swap(s, ["file"], (x) => transfer(x.file));
  });
})();
