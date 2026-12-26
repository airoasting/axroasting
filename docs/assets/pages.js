"use strict";
// 카드마다 여는 상세 페이지의 렌더러다. 본문 데이터는 assets/pages/*.js가 AX_PAGES에 등록한다.
// 데이터의 모든 문자열은 일반 텍스트로 다루고 HTML로 해석하지 않는다.
window.AX_PAGES = window.AX_PAGES || {};

// 홈 화면 카드 순서와 같은 순서다. 이전·다음 이동과 카드 연결이 이 배열을 따른다.
const pageOrder = [
  ["curriculum", "l00", "loops", "find", "criteria", "distill", "sample"],
  ["l01", "l02", "l03", "l04", "convert"],
  ["l05", "runcheck", "rubric", "troubleshoot"],
  ["l06", "l07", "l08", "reviewer"],
  ["l09", "l10", "reassess"],
  ["glossary", "references"],
];
// resources[i][n] 카드가 여는 페이지. 작성기 카드는 작업 화면으로 바로 간다.
// 견본(sample)은 카드가 없고 업무 선정 기준(criteria) 안에서 연다. 데이터의 parent가 돌아갈 곳이다.
const cardPages = [
  ["find", "criteria", "distill", null],
  ["l01", "l02", "l03", "l04", "convert"],
  ["l05", "runcheck", "rubric", null, "troubleshoot"],
  ["l06", "l07", "l08", "reviewer"],
  ["l09", "l10", null, "reassess"],
];
const pageStageNames = ["증류", "채용", "실행", "검증", "개선", "참고"];
// 데이터의 stage가 -1이면 증류 앞의 오리엔테이션이다.
const pageStageName = (stage) => (stage < 0 ? "오리엔테이션" : pageStageNames[stage]);

// 과정 일정을 나무 팔레트에 물감 네 개로 놓는다. ol로 쓰면 슬라이드가 항목마다 갈라지므로 div로 둔다. 물감 색(t1~t4)은 아래 시간표의 색과 같다.
function courseFigure(items) {
  return `<figure class="course-fig wood pb-lobe">${boardShape("lobe")}<div class="cf-row" role="list">${items
    .map(([tone, when, what, out, stage], i) => {
      const [name, time] = when.split(", ");
      return `<div role="listitem"><h3 class="${tone}">${fmDaub(i)}<span>${pageText(name)}${time ? `<small>${pageText(time)}</small>` : ""}</span></h3><p>${pageText(what)}</p><dl><dt>산출물</dt><dd>${pageText(out)}</dd><dt>사이트의 단계</dt><dd>${pageText(stage)}</dd></dl></div>`;
    })
    .join("")}</div></figure>`;
}

function pageIds() {
  return pageOrder.flat().filter((id) => window.AX_PAGES[id]);
}
function cardPage(i, n) {
  const id = cardPages[i]?.[n];
  return id && window.AX_PAGES[id] ? id : null;
}
function pageText(v) {
  return escapeText(v);
}
function citeMarks(list) {
  if (!Array.isArray(list) || !list.length) return "";
  return (
    '<span class="doc-cite">' +
    list
      .map(
        (n) =>
          `<button type="button" data-jump="doc-src-${n}" aria-label="근거 자료 ${n}번으로 이동">${n}</button>`,
      )
      .join("") +
    "</span>"
  );
}
// 01강 하네스 도식: 6대 하네스 요소가 LLM을 둘러싸고, 2개 루프 요건이 그 실행을 반복시킨다.
// 원 배치는 유지하고, 칸마다 라인아트 아이콘을 넣는다. 아이콘은 inkIcons, secArt에서 가져온다.
// 원 도식의 선. 바깥 테, 여섯 칸이 놓이는 궤도, 칸 원, 가운데 원을 펜 선으로 그린다.
function hfSketch() {
  const pos = [[66, 22], [82, 50], [66, 78], [34, 78], [18, 50], [34, 22]];
  const wob = (cx, cy, r, k) => {
    // 손으로 그린 원: 반지름을 조금씩 흔들고 끝을 살짝 겹친다.
    let d = "";
    for (let i = 0; i <= 98; i++) {
      const a = (i / 96) * Math.PI * 2 + k;
      const rr = r * (1 + 0.008 * Math.sin(a * 3 + k * 3));
      d += `${i ? "L" : "M"}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
    }
    return d;
  };
  return `<svg class="hf-sketch" viewBox="0 0 100 100"><g class="ink">
    <circle class="hf-outer" cx="50" cy="50" r="48.5"/>
    <circle class="hf-orbit" cx="50" cy="50" r="32"/>
    ${pos.map(([x, y], k) => `<path class="pp" d="${wob(x, y, 13.6, k)}"/>`).join("")}
    <path class="hf-core-ring" d="${wob(50, 50, 16.4, 2)}"/>
  </g></svg>`;
}
function harnessDiagram() {
  const parts = [["Context", "목표·배경", "folder"], ["Role", "역할", "hire"], ["Rubric", "평가 기준", "ruler"], ["Tools", "도구", "wrench"], ["Workflow", "작업 순서", "form"], ["Guardrail", "금지선", "shield"]];
  const loop = [["Trigger", "시작 조건", "무엇이 루프를 시작하는지 정합니다", "예: 프롬프트 입력, 예약된 시각, 새 메일·파일 도착", "clock"], ["Stop", "종료 규칙", "성공 조건, 최대 반복 수, 실패 시 출구를 정합니다", "예: /goal 완료 기준 충족, 최대 반복 수, 10분 제한", "stop"]];
  const art = (key, cls) => `<svg class="${cls}" viewBox="0 0 120 112" aria-hidden="true"><g class="ink">${inkIcons[key] || secArt[key] || ""}</g></svg>`;
  return `<figure class="harness-fig hf-art" role="img" aria-label="6대 하네스 요소(Context, Role, Rubric, Tools, Workflow, Guardrail)가 LLM을 둘러싸고, 2개 루프 요건(Trigger 시작 조건, Stop 종료 규칙)이 하네스를 반복 실행합니다.">
    <div class="hf-ring" aria-hidden="true">${hfSketch()}<div class="hf-core"><small>엔진</small><b>LLM</b><span>스킬을 읽고 일함</span></div>
    ${parts.map(([en, ko, key], k) => `<div class="hf-node n${k + 1}">${art(key, "hf-icon")}<b><i>${k + 1}</i>${en}</b><span>${ko}</span></div>`).join("")}</div>
    <div class="hf-loop" aria-hidden="true"><span class="hf-pill">Loop · 종료 조건까지 반복</span>
    ${loop.map(([en, ko, d, ex, key], k) => `${k ? '<p class="hf-repeat">↓ 하네스를 반복 실행 ↻</p>' : ""}<div class="hf-card">${art(key, "hf-card-icon")}<div><h4><i>${k + 7}</i>${en} · ${ko}</h4><p>${d}</p><em>${ex}</em></div></div>`).join("")}</div>
  </figure>`;
}
// 슬라이드형 도식. 데이터는 페이지 파일에 두고, 모양은 여기서만 정한다.
// 라인아트 세밀화: 가는 펜 한 자루, 따뜻한 종이, 강조색 하나. 잉크는 currentColor, 종이는 .pp.
const INK_ACCENT = "#b5532c";
const inkIcons = {
  design: `<path class="pp" d="M22 18 L86 12 L94 96 L30 102 Z"/><path d="M78 13 L86 12 L87.5 22 Q82 18 78 13"/>
    <path class="fine" d="M34 34 Q56 31 78 30 M35 46 Q58 43 80 42 M36 58 Q52 56 70 55 M37 70 Q57 68 76 66 M38 82 Q50 81 60 80"/>
    <g class="mv-write"><path class="acc" d="M57 97 L104 45 Q108 44 111 49 L64 102 Z"/><path class="pp" d="M57 97 L50 107 L64 102 Z"/><path class="blot" d="M50 107 L52.5 103.5 L55 105.5 Z"/><path class="fine" d="M100 49 L107 55"/></g>`,
  hire: `<g class="mv-swing"><path class="acc-line" d="M44 2 C43 24 52 33 60 36 M76 2 C77 24 68 33 60 36"/><path class="pp" d="M54 33 L66 33 L66 43 L54 43 Z"/>
    <path class="pp" d="M30 42 L90 42 Q95 42 95 47 L95 99 Q95 104 90 104 L30 104 Q25 104 25 99 L25 47 Q25 42 30 42 Z"/>
    <circle class="pp" cx="45" cy="66" r="11"/><circle cx="45" cy="63" r="4"/><path d="M37 75 Q45 67 53 75"/>
    <path class="fine" d="M62 59 L86 59 M62 67 L82 67 M62 75 L76 75"/><path class="fine" d="M32 92 L32 98 M35 92 L35 98 M37 92 L37 98 M41 92 L41 98 M44 92 L44 98 M46 92 L46 98 M50 92 L50 98 M53 92 L53 98"/><path class="fine" d="M62 95 L86 95"/></g>`,
  trial: `<path class="pp" d="M18 26 Q60 24 102 26 L101 103 Q60 105 19 103 Z"/><path d="M18 40 Q60 38 102 40"/><path d="M38 18 L38 32 M82 18 L82 32"/>
    <path class="fine" d="M38.5 40 L38.5 103 M60 40 L60 103 M81.5 40 L81.5 103 M18.5 71.5 L101.5 71.5"/>
    <path class="acc-line tick" d="M23 56 L28 62 L35 50"/><path class="acc-line tick" d="M44 56 L49 62 L56 50"/><path class="acc-line tick" d="M65 56 L70 62 L77 50"/><path class="acc-line tick" d="M86 56 L91 62 L98 50"/><path class="acc-line tick" d="M23 87 L28 93 L35 81"/><path class="fine" d="M45 82 L55 92 M55 82 L45 92"/><circle class="fine" cx="70" cy="87" r="3"/>`,
  review: `<path class="pp" d="M16 14 Q48 12 80 14 L79 100 Q48 102 17 100 Z"/>
    <path d="M24 26 L33 26 L33 35 L24 35 Z M24 46 L33 46 L33 55 L24 55 Z M24 66 L33 66 L33 75 L24 75 Z"/>
    <path class="acc-line" d="M25 30 L28.5 34 L35 24 M25 50 L28.5 54 L35 44"/><path d="M25.5 67.5 L31.5 73.5 M31.5 67.5 L25.5 73.5"/>
    <path class="fine" d="M40 30 L70 30 M40 50 L66 50 M40 70 L72 70 M24 88 L60 88"/>
    <g class="mv-scan"><circle class="pp" cx="80" cy="68" r="17"/><circle class="fine" cx="80" cy="68" r="13"/><path class="thick" d="M92 81 L108 98"/></g>`,
  ruler: `<g transform="rotate(-18 60 60)"><path class="pp" d="M12 50 Q60 48.5 108 50 L108 70 Q60 71 12 70 Z"/><path class="fine" d="M22 50 L22 59 M32 50 L32 55 M42 50 L42 59 M52 50 L52 55 M62 50 L62 59 M72 50 L72 55 M82 50 L82 59 M92 50 L92 55"/></g>
    <path class="acc-line" d="M70 92 L78 100 L97 79"/>`,
  skillfile: `<path class="pp" d="M28 10 Q52 9 74 10 L92 28 Q93 66 92 104 Q60 105 28 104 Q27 57 28 10 Z"/><path d="M74 10 L74 28 L92 28"/>
    <path class="fine" d="M38 24 L62 24"/><path class="acc-line" d="M38 40 L54 40"/><path class="fine" d="M38 50 L82 50 M38 58 L78 58 M38 66 L82 66 M38 80 L70 80 M38 88 L76 88"/>`,
  launch: `<path class="fine" d="M6 96 L12 93 M18 90 L24 87 M30 84 L35 81.5"/>
    <g class="mv-float"><path class="pp" d="M16 60 L106 20 L78 94 L60 68 Z"/><path d="M60 68 L106 20"/><path class="acc" d="M60 68 L58 88 L70 77 Z"/></g>`,
  plan: `<g class="mv-spin"><path d="M26 66 A34 34 0 0 1 88 40"/><path d="M88 40 L78 39.5 M88 40 L88.5 30"/>
    <path d="M94 56 A34 34 0 0 1 32 82"/><path d="M32 82 L42 82.5 M32 82 L31.5 92"/></g>
    <path class="pp" d="M48 46 L72 46 L72 78 L48 78 Z"/><path class="acc-line" d="M52 73 L57 66 L62 69 L68 56"/><path class="fine" d="M52 52 L66 52"/>`,
};
const secArt = {
  book: `<path class="pp" d="M60 34 C48 26 30 26 16 30 L16 94 C30 90 48 90 60 98 C72 90 90 90 104 94 L104 30 C90 26 72 26 60 34 Z"/><path d="M60 34 L60 98"/>
    <path class="fine" d="M24 42 Q38 39 52 42 M24 52 Q38 49 52 52 M24 62 Q38 59 52 62 M24 72 Q34 70 46 72 M68 42 Q82 39 96 42 M68 52 Q82 49 96 52 M68 62 Q80 60 92 62"/>
    <g class="mv-flutter"><path class="acc" d="M84 28 L84 58 L80 52 L76 58 L76 28 Z"/></g>`,
  sign: `<path d="M60 18 L60 106"/><g class="mv-sway"><path class="pp" d="M30 26 L86 26 L97 35 L86 44 L30 44 Z"/><path class="fine" d="M38 35 L74 35"/></g>
    <path class="pp" d="M90 54 L34 54 L23 63 L34 72 L90 72 Z"/><path class="fine" d="M44 63 L82 63"/><path class="acc-line" d="M60 18 L60 22"/>
    <path class="fine" d="M42 106 L46 98 M48 106 L50 100 M72 106 L74 99 M78 106 L76 100"/>`,
  compass: `<circle class="pp" cx="60" cy="58" r="38"/><circle class="fine" cx="60" cy="58" r="31"/>
    <path class="fine" d="M60 22 L60 30 M60 86 L60 94 M24 58 L32 58 M88 58 L96 58 M35 33 L39 37 M85 33 L81 37 M35 83 L39 79 M85 83 L81 79"/>
    <g class="mv-needle"><path class="acc" d="M60 30 L66 58 L54 58 Z"/><path class="pp" d="M66 58 L60 86 L54 58 Z"/></g><circle class="blot" cx="60" cy="58" r="2.4"/><path d="M60 14 Q54 10 60 6 Q66 10 60 14"/>`,
  folder: `<path class="pp" d="M16 34 L42 34 L49 42 L102 42 L102 100 L16 100 Z"/>
    <g class="mv-peek"><path class="pp" d="M28 24 L86 20 L90 70 L32 74 Z"/><path class="fine" d="M36 34 L78 31 M37 44 L80 41 M38 54 L70 52"/></g>
    <path class="pp" d="M12 54 L98 51 L104 101 L16 102 Z"/><path class="fine" d="M44 72 L72 71 L72 81 L44 82 Z"/><path class="acc-line" d="M50 77 L66 76.5"/>`,
  contract: `<path class="pp" d="M24 12 Q57 10 90 12 L89 104 Q57 106 25 104 Z"/>
    <path class="fine" d="M34 26 L80 26 M34 36 L80 36 M34 46 L74 46 M34 56 L80 56 M34 66 L66 66"/>
    <path class="acc-line sig" d="M33 88 Q37 78 41 88 T49 86 T57 84 Q60 90 64 84"/>
    <g class="mv-stamp"><circle class="acc-line" cx="76" cy="85" r="11"/><circle class="acc-line" cx="76" cy="85" r="7.5" style="stroke-width:.8"/></g>`,
  form: `<path class="pp" d="M24 18 Q60 16 96 18 L95 104 Q60 106 25 104 Z"/><path class="pp" d="M46 11 L74 11 L74 24 L46 24 Z"/>
    <path class="fine" d="M34 36 L58 36"/><path d="M34 41 L86 41 L86 52 L34 52 Z"/>
    <path class="fine" d="M34 63 L54 63"/><path d="M34 68 L86 68 L86 79 L34 79 Z"/>
    <path class="fine" d="M34 89 L56 89"/><path class="acc-line" d="M34 97 L62 97"/>
    <g class="mv-write"><path class="acc" d="M66 96 L98 64 Q101 63 103 66 L71 99 Z"/><path class="pp" d="M66 96 L62 103 L71 99 Z"/><path class="blot" d="M62 103 L63.5 100.5 L65.5 101.8 Z"/></g>`,
  scale: `<path d="M60 24 L60 98"/><path class="pp" d="M40 98 Q60 96 80 98 L74 105 L46 105 Z"/><circle class="pp" cx="60" cy="21" r="3.2"/>
    <g class="mv-tilt"><path d="M20 30 Q60 28 100 30"/><path class="fine" d="M23 30 L12 60 M23 30 L34 60 M97 30 L86 60 M97 30 L108 60"/>
    <path class="pp" d="M9 60 Q23 74 37 60 Z"/><path class="acc" d="M83 60 Q97 74 111 60 Z"/></g>`,
  stack: `<path class="pp" d="M36 16 L100 12 L104 72 L40 76 Z"/><path class="pp" d="M27 28 L91 26 L93 86 L29 88 Z"/>
    <g class="mv-peek"><path class="pp" d="M16 40 Q50 39 82 40 L82 102 Q50 103 16 102 Z"/><path class="acc-line" d="M25 51 L50 51"/><path class="fine" d="M25 61 L74 61 M25 69 L70 69 M25 77 L74 77 M25 85 L60 85 M25 93 L68 93"/></g>`,
  transfer: `<path class="pp" d="M6 32 Q25 31 44 32 L44 82 Q25 83 6 82 Z"/><path class="fine" d="M12 42 L38 42 M12 50 L34 50 M12 58 L38 58 M12 66 L30 66 M12 74 L36 74"/>
    <path class="pp" d="M76 20 Q94 19 112 20 L112 90 Q94 91 76 90 Z"/><path class="acc-line" d="M82 30 L98 30"/><path class="fine" d="M82 40 L106 40 M82 48 L102 48 M82 56 L106 56 M82 64 L98 64 M82 72 L104 72 M82 80 L96 80"/>
    <g class="mv-nudge"><path d="M49 57 Q59 52 70 57 M64 51.5 L70.5 57 L64 62"/></g>`,
  terminal: `<path class="pp" d="M10 20 Q60 18 110 20 L110 96 Q60 98 10 96 Z"/><path d="M10 33 Q60 32 110 33"/><circle class="fine" cx="19" cy="26.5" r="2.2"/><circle class="fine" cx="27" cy="26.5" r="2.2"/><circle class="fine" cx="35" cy="26.5" r="2.2"/>
    <path class="acc-line" d="M20 48 L28 54 L20 60"/><path class="fine" d="M36 54 L78 54 M20 71 L92 71 M20 81 L68 81"/>
    <g class="mv-blink"><path class="blot" d="M83 49 L90 49 L90 59 L83 59 Z"/></g>`,
  archive: `<path class="pp" d="M30 46 L33 22 L64 20 L66 46"/><path class="fine" d="M38 30 L58 29"/>
    <path class="pp" d="M18 46 L102 46 L98 102 Q60 104 22 102 Z"/><path class="fine" d="M46 62 L74 62 L74 72 L46 72 Z"/><path class="acc-line" d="M53 67 L67 67"/>
    <g class="mv-peek"><path class="pp" d="M12 34 Q60 31 108 34 L108 46 L12 46 Z"/></g>`,
  wrench: `<path class="acc-line" d="M20 30 L20 42 M14 36 L26 36"/><path class="fine" d="M98 84 L98 92 M94 88 L102 88"/>
    <g class="mv-wrench"><path class="pp" d="M30 92 L70 52 Q64 38 74 28 Q82 21 92 24 L82 34 L86 42 L94 44 L102 34 Q106 46 96 54 Q86 62 76 58 L36 98 Q30 102 27 97 Q25 94 30 92 Z"/><circle class="fine" cx="31.5" cy="95.5" r="1.8"/></g>`,
  clock: `<path d="M30 24 Q36 15 45 20 M90 24 Q84 15 75 20"/><circle class="pp" cx="60" cy="58" r="40"/><circle class="fine" cx="60" cy="58" r="34"/>
    <path class="fine" d="M60 26 L60 31 M60 85 L60 90 M28 58 L33 58 M87 58 L92 58"/>
    <path class="acc-line" d="M60 58 L75 66"/><g class="mv-hand"><path d="M60 58 L60 35"/></g><circle class="blot" cx="60" cy="58" r="2.4"/>`,
  stop: `<path d="M60 66 L60 106"/><path class="fine" d="M48 106 L72 106"/>
    <g class="mv-rock"><path class="acc" d="M85.9 50.7 L70.7 65.9 L49.3 65.9 L34.1 50.7 L34.1 29.3 L49.3 14.1 L70.7 14.1 L85.9 29.3 Z"/><path class="paper-line" d="M44 40 L76 40"/></g>`,
  flag: `<path d="M30 14 L30 106"/><circle class="pp" cx="30" cy="11" r="3"/><path class="fine" d="M18 106 L42 106"/>
    <g class="mv-wave"><path class="acc" d="M31 18 Q50 12 66 20 T100 20 L100 54 Q84 46 66 54 T31 52 Z"/></g>`,
  branch: `<path d="M60 104 L60 64"/><path d="M60 64 Q60 44 32 30"/><path d="M32 30 L42 30 M32 30 L37 39"/>
    <path class="acc-line" d="M60 64 Q60 44 88 30"/><path class="acc-line" d="M88 30 L78 30 M88 30 L83 39"/>
    <g class="mv-pulse"><circle class="acc" cx="60" cy="64" r="4"/></g>`,
  scissors: `<path class="fine" d="M8 104 L16 104 M24 104 L32 104 M40 104 L48 104 M72 104 L80 104 M88 104 L96 104 M104 104 L112 104"/>
    <g class="mv-snip-a"><path class="pp" d="M44 80 L96 18 Q100 16 99 21 L50 84 Z"/><circle class="pp" cx="38" cy="88" r="10"/></g>
    <g class="mv-snip-b"><path class="pp" d="M76 80 L24 18 Q20 16 21 21 L70 84 Z"/><circle class="pp" cx="82" cy="88" r="10"/></g><circle class="acc" cx="60" cy="62" r="2.6"/>`,
  shield: `<path class="pp" d="M60 12 Q80 22 98 20 Q100 66 60 102 Q20 66 22 20 Q40 22 60 12 Z"/><path class="fine" d="M60 20 Q76 28 90 27 Q91 64 60 93 Q29 64 30 27 Q44 28 60 20 Z"/>
    <g class="mv-pulse"><path class="acc-line" d="M44 56 L56 68 L78 44"/></g>`,
  plug: `<path class="pp" d="M80 30 Q100 29 110 30 L110 86 Q100 87 80 86 Z"/><path d="M83 47 L83 55 M83 61 L83 69"/><path class="fine" d="M96 40 L104 40 M96 76 L104 76"/>
    <g class="mv-nudge"><path class="pp" d="M40 42 L62 42 Q68 42 68 48 L68 68 Q68 74 62 74 L40 74 Z"/><path d="M68 51 L77 51 M68 65 L77 65"/><path class="acc-line" d="M40 58 Q24 58 20 72 Q16 90 6 92"/></g>`,
  flask: `<path class="pp" d="M52 16 L52 44 L24 94 Q22 102 32 102 L88 102 Q98 102 96 94 L68 44 L68 16 Z"/><path d="M46 14 L74 14"/>
    <path class="acc-line" d="M36 74 Q60 70 84 74"/><path class="fine" d="M40 82 L80 82 M34 90 L86 90"/>
    <g class="mv-bubble"><circle class="fine" cx="52" cy="64" r="3"/><circle class="fine" cx="66" cy="56" r="2.2"/><circle class="fine" cx="58" cy="46" r="1.6"/></g>`,
  gauge: `<path class="pp" d="M14 76 A46 46 0 0 1 106 76 Z"/><path class="fine" d="M24 76 A36 36 0 0 1 96 76"/>
    <path class="fine" d="M60 30 L60 38 M27 43 L33 49 M93 43 L87 49 M14 76 L22 76 M106 76 L98 76"/><path class="acc-line" d="M86 51 A36 36 0 0 1 96 76"/>
    <g class="mv-gauge"><path d="M60 76 L40 46"/></g><circle class="blot" cx="60" cy="76" r="3"/><path class="pp" d="M34 84 L86 84 L90 102 L30 102 Z"/>`,
  easel: `<path d="M60 16 L60 26"/><path class="pp" d="M14 26 Q60 24 106 26 L106 78 Q60 80 14 78 Z"/><path d="M40 79 L28 106 M80 79 L92 106 M60 79 L60 100"/>
    <path class="fine" d="M26 68 L94 68"/><path class="thick" d="M36 68 L36 56 M50 68 L50 48 M64 68 L64 52"/><path class="acc-line" d="M78 68 L78 36" style="stroke-width:4.2"/>`,
  medal: `<g class="mv-swing"><path class="acc" d="M44 4 L56 4 L66 46 L56 50 Z"/><path class="pp" d="M76 4 L64 4 L54 46 L64 50 Z"/>
    <circle class="pp" cx="60" cy="74" r="24"/><circle class="fine" cx="60" cy="74" r="18"/>
    <path class="acc-line" d="M60 64 L62.5 70.6 L69.5 70.9 L64 75.3 L65.9 82.1 L60 78.2 L54.1 82.1 L56 75.3 L50.5 70.9 L57.5 70.6 Z"/></g>`,
  laptop: `<path class="pp" d="M26 28 L94 28 Q97 28 97 31 L97 78 L23 78 L23 31 Q23 28 26 28 Z"/><path class="fine" d="M30 34 L90 34 L90 72 L30 72 Z"/>
    <path class="pp" d="M12 80 L108 80 L101 92 L19 92 Z"/><path class="fine" d="M50 86 L70 86"/>
    <path class="acc-line draw-late" d="M47 53 L55 61 L73 43"/>`,
};
function artBlock(key) {
  const art = secArt[key] || inkIcons[key];
  return art ? `<div class="sec-art" aria-hidden="true"><svg viewBox="0 0 120 112"><g class="ink-art">${art}<path class="fine ground" d="M8 109 Q60 106 112 109"/></g></svg></div>` : "";
}
function inkDefs() {
  return `<svg class="ink-defs" width="0" height="0" aria-hidden="true"><filter id="ink-wobble" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.6"/><feGaussianBlur stdDeviation="0.15"/></filter></svg>`;
}
function inkFlow(f) {
  return `<figure class="ink-flow"><figcaption>${pageText(f.label || "")}</figcaption><ol>${f.items
    .map(([k, t, d], i) => `<li class="${(f.muted || []).includes(i) ? "muted" : ""}"><svg viewBox="0 0 120 112" aria-hidden="true"><g class="ink">${inkIcons[f.ink[i]] || secArt[f.ink[i]] || ""}<path class="fine ground" d="M8 109 Q60 106 112 109"/></g></svg><small>${pageText(k)}</small><b>${pageText(t)}</b>${d ? `<span>${pageText(d)}</span>` : ""}</li>`)
    .join("")}</ol>${f.note ? `<p class="ink-note">${pageText(f.note)}</p>` : ""}</figure>`;
}
// 흐름 칸 오른쪽 위에 넣는 작은 라인아트 아이콘.
function flowIcon(key) {
  const art = inkIcons[key] || secArt[key];
  return art ? `<svg class="dg-flow-icon" viewBox="0 0 120 112" aria-hidden="true"><g class="ink">${art}</g></svg>` : "";
}
function flowDiagram(f) {
  if (f.ink) return inkFlow(f);
  const muted = f.muted || [];
  return `<figure class="dg-flow${f.chevron ? " chevron" : ""}"><figcaption>${pageText(f.label || "")}</figcaption><ol>${f.items
    .map(([k, t, d], i) => `<li class="${muted.includes(i) ? "muted" : ""}${f.icons ? " has-icon" : ""}">${f.icons ? flowIcon(f.icons[i]) : ""}<small>${pageText(k)}</small><b>${pageText(t)}</b>${d ? `<span>${pageText(d)}</span>` : ""}</li>`)
    .join("")}</ol>${f.note ? `<p class="dg-note">${pageText(f.note)}</p>` : ""}</figure>`;
}
function cardsDiagram(c) {
  return `<figure class="dg-cards cols-${c.cols || c.items.length}">${c.label ? `<figcaption>${pageText(c.label)}</figcaption>` : ""}<div>${c.items
    .map(([k, t, d, foot, en]) => `<article>${k ? `<small>${pageText(k)}</small>` : ""}<h3>${axRoman[t] ? axRole(t) : pageText(t)}</h3>${en ? `<span class="dg-en">${pageText(en)}</span>` : ""}${Array.isArray(d) ? `<dl class="dg-ps"><dt>고민</dt><dd>${pageText(d[0])}</dd><dt>해결</dt><dd>${pageText(d[1])}</dd></dl>` : d ? `<p>${pageText(d)}</p>` : ""}${foot ? `<em>${pageText(foot)}</em>` : ""}</article>`)
    .join("")}</div></figure>`;
}
function compareDiagram(c) {
  const lane = (col) =>
    col.kind === "cycle"
      ? `<div class="dg-cycle"><b class="dg-cycle-core">${pageText(col.core)}</b>${col.steps.map((t, i) => `<span class="p${i + 1}">${pageText(t)}</span>`).join("")}</div>`
      : `<ol class="dg-line">${col.steps.map((t) => `<li>${pageText(t)}</li>`).join("")}</ol>`;
  return `<figure class="dg-compare">${c.cols
    .map((col) => `<section class="${col.kind}"><h3><small>${pageText(col.tag)}</small>${pageText(col.title)}</h3>${lane(col)}<dl>${col.facts.map(([k, v]) => `<dt>${pageText(k)}</dt><dd>${pageText(v)}</dd>`).join("")}</dl></section>`)
    .join('<i class="dg-vs" aria-hidden="true">vs</i>')}</figure>`;
}
function loopDiagram(l) {
  const pos = ["top", "right", "left"];
  return `<figure class="ink-loop">${l.label ? `<figcaption>${pageText(l.label)}</figcaption>` : ""}<div class="il-row">
    <div class="il-end il-in"><small>${pageText(l.trigger[1])}</small><b>${pageText(l.trigger[0])}</b><span>${pageText(l.trigger[2])}</span></div>
    <div class="il-wheel"><svg viewBox="0 0 300 226" aria-hidden="true"><g class="ink">
      <path d="M184.5 44.7 A92 92 0 0 1 241.1 142.8"/><path d="M247.3 134.6 L241.1 142.8 L237.4 133.2"/>
      <path d="M196 197 Q150 218 104 197"/><path d="M114 200 L104 197 L110 189"/>
      <path class="acc-line" d="M58.9 142.8 A92 92 0 0 1 115.5 44.7"/><path class="acc-line" d="M109.1 52.7 L115.5 44.7 L105.3 43.5"/>
    </g></svg><b class="il-core">${pageText(l.core)}</b>${l.steps
      .map(([k, t, d], i) => `<div class="il-node ${pos[i]}"><small>${pageText(k)}</small><b>${pageText(t)}</b><span>${pageText(d)}</span></div>`)
      .join("")}</div>
    <div class="il-end il-out"><small>${pageText(l.stop[1])}</small><b>${pageText(l.stop[0])}</b><span>${pageText(l.stop[2])}</span></div>
  </div></figure>`;
}
// 01강 「에이전트 경영 팔레트」 도표. 질문 데이터는 site.js의 AX_FRAMEWORK에 있고, 좌표는 원본 그림(1600×2000)과 같다.
const axNum = (i) => String(i + 1).padStart(2, "0");
function axPolar(r, a) {
  const t = (a * Math.PI) / 180;
  return [800 + r * Math.sin(t), 881 - r * Math.cos(t)];
}
function axArc(r1, r2, a1, a2) {
  const p = (r, a) => axPolar(r, a).map((n) => n.toFixed(1)).join(" ");
  return `M${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
}
const axCell = (i) => [-90 + i * 22.5, -67.5 + i * 22.5];
// 팔레트의 나무 테두리. 왼쪽 위를 부풀려 엄지 구멍을 낸다. 구멍은 비워 두고 붓은 두지 않는다.
const axSmooth = (pts) => {
  const f = (p) => p.map((v) => v.toFixed(1)).join(" "), at = (k) => pts[Math.max(0, Math.min(pts.length - 1, k))];
  return pts.slice(1).map((b, i) => {
    const p = pts[i], a = at(i - 1), d = at(i + 2);
    return `C${f([p[0] + (b[0] - a[0]) / 6, p[1] + (b[1] - a[1]) / 6])} ${f([b[0] - (d[0] - p[0]) / 6, b[1] - (d[1] - p[1]) / 6])} ${f(b)}`;
  }).join(" ");
};
const axRimPath = (() => {
  const pts = [];
  for (let a = -90; a <= 90; a += 3) pts.push(axPolar(798 + 136 * Math.exp(-(((a + 47) / 12) ** 2)), a));
  return `M2 881 ${axSmooth(pts)} L1598 881`;
})();
// 캔버스 안 작은 팔레트의 아래쪽. 큰 도표의 나무판은 axFoot와 axWide가 닫는다.
const axLip = "M2 881 C2 926 60 950 190 955 C420 966 640 962 790 956 C850 953 880 936 930 936 C980 936 1010 953 1070 956 C1230 963 1400 960 1430 954 C1545 948 1598 924 1598 881";
const axHole = (() => {
  const [x, y] = axPolar(834, -47).map((v) => +v.toFixed(1));
  return `<g transform="translate(${x} ${y}) rotate(43)"><ellipse class="axm-hole-in" rx="50" ry="78"/><ellipse class="axm-hole" cx="4" cy="5" rx="43" ry="70"/></g>`;
})();
// 질문 칸 하나. 바깥 끝을 짜 놓은 물감처럼 둥글고 고르지 않게 맺는다.
function axDaub(r1, a1, a2, i) {
  const w = a2 - a1, wave = (k) => 4 * Math.sin(i * 1.9 + k * 2.3);
  const pts = [[0, 676], [0.03, 712], [0.12, 738], [0.3, 743], [0.5, 736], [0.7, 744], [0.88, 738], [0.97, 712], [1, 676]].map(([t, rr], k) => axPolar(rr + (k > 1 && k < 7 ? wave(k) : 0), a1 + w * t));
  const p = (rr, a) => axPolar(rr, a).map((n) => n.toFixed(1)).join(" ");
  return `M${p(r1, a1)} L${p(676, a1)} ${axSmooth(pts)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
}
const axGlint = (a1) => { const p = (a) => axPolar(716, a).map((n) => n.toFixed(1)).join(" "); return `<path class="axm-glint" d="M${p(a1 + 2.6)} A716 716 0 0 1 ${p(a1 + 6.6)}"/>`; };
// 반원의 질문은 칸이 좁아 원본과 같은 곳에서 줄을 바꾼다. 이어 붙이면 AX_FRAMEWORK의 질문과 같아야 한다.
const axBreaks = [
  ["에이전트를 쓰는", "고객의 어떤", "문제부터 풀까?"],
  ["상품은 어떻게", "바꾸고 수익은", "어디서 낼까?"],
  ["고객의 에이전트가", "우리를 고르도록", "무엇을 바꿀까?"],
  ["고객의 에이전트와", "어떤 거래까지", "직접 할까?"],
  ["어떤 일부터", "에이전트에게", "위임할까?"],
  ["어떤 경험과", "판단 기준을", "조직에 남길까?"],
  ["사람과 에이전트는", "언제, 어떻게 일을", "주고받을까?"],
  ["성과를 어떻게", "검증하고,", "무엇을 바꿀까?"],
  ["팀의 역할과", "인력 배치를", "어떻게 바꿀까?"],
  ["어떤 역량을", "키우고", "어떤 기여를", "보상할까?"],
  ["에이전트는", "어디까지", "결정하고,", "누가 책임질까?"],
  ["사고를 어떻게", "예방하고", "수습할까?"],
  ["전환은 누가", "이끌고 팀은", "어떻게 꾸릴까?"],
  ["어떤 기술을", "직접 개발하고", "어떤 기술을", "외부에서", "확보할까?"],
  ["예산과 인력을", "어디에 먼저", "투입할까?"],
  ["어떤 기준으로", "투자를 늘리거나", "멈출까?"],
];
function axText(x, y, lines, cls, gap) {
  return `<text class="${cls}" text-anchor="middle">${lines.map((t, i) => `<tspan x="${x.toFixed(1)}" y="${(y + i * gap).toFixed(1)}">${pageText(t)}</tspan>`).join("")}</text>`;
}
// 4대 의제 앞에 붙는 로마 숫자. 도표, 카드, 이후 질문 목록이 함께 쓴다.
const axRoman = { "사업 재설계": "I", "업무 재설계": "II", "조직 재설계": "III", "전환 재설계": "IV" };
const axTone = (name) => "r" + Object.keys(axRoman).indexOf(name);
const axRole = (name) => `<i class="ax-rn ${axTone(name)}">${axRoman[name]}</i>${pageText(name)}`;
// 도표 안에서는 알약 모양 이름표를 제목 위에 둔다. 옆에 붙이면 글자가 곡선에 닿는다. x는 가운데, y는 제목의 밑선이다.
const axRoleText = (x, y, name, cls, size) => {
  const w = size * 1.35, h = size * 0.8, top = y - size * 0.98 - h;
  return `<g class="${cls}" text-anchor="middle"><rect class="ax-pill ${axTone(name)}" x="${(x - w / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}"/><text class="ax-pill-n" x="${x}" y="${(top + h * 0.76).toFixed(1)}" font-size="${(size * 0.6).toFixed(1)}">${axRoman[name]}</text><text x="${x}" y="${y}">${name}</text></g>`;
};
// 짜 놓은 물감 한 덩이의 외곽선. 네모에 가까운 타원에 물결을 조금 준다. seed가 같으면 늘 같은 모양이다.
function axBlob(x, y, rx, ry, seed) {
  const n = 14, pts = [];
  for (let k = 0; k < n; k++) {
    const t = (k / n) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
    const w = 1 + 0.028 * Math.sin(seed * 2.1 + k * 2.7) + 0.022 * Math.cos(seed * 1.3 + k * 4.1);
    pts.push([x + rx * w * Math.sign(c) * Math.abs(c) ** 0.72, y + ry * w * Math.sign(s) * Math.abs(s) ** 0.72]);
  }
  const f = (p) => p.map((v) => v.toFixed(1)).join(" ");
  const at = (k) => pts[(k + n) % n];
  return `M${f(pts[0])}${pts.map((p, k) => {
    const [a, b, d] = [at(k - 1), at(k + 1), at(k + 2)];
    return `C${f([p[0] + (b[0] - a[0]) / 6, p[1] + (b[1] - a[1]) / 6])} ${f([b[0] - (d[0] - p[0]) / 6, b[1] - (d[1] - p[1]) / 6])} ${f(b)}`;
  }).join("")}Z`;
}
// 물감의 두께(아래쪽 그늘)와 윤기(위쪽 빛)
const axPaint = (x, y, rx, ry, seed, cls) => `<path class="axp-shade" d="${axBlob(x + 4, y + 8, rx, ry, seed)}"/><path class="${cls}" d="${axBlob(x, y, rx, ry, seed)}"/><path class="axp-shine" d="M${x - rx * 0.86} ${y - ry * 0.4} Q${x - rx * 0.82} ${y - ry * 0.8} ${x - rx * 0.5} ${y - ry * 0.84}"/>`;
// 아래쪽 의제의 질문 칸. 윗변은 핵심 과제 띠에 붙고, 아랫변은 반원의 물감처럼 고르지 않게 맺는다.
function axDrip(x, w, y1, y2, i) {
  const s = 5 * Math.sin(i * 1.9), h = y2 - 6;
  const pts = [[0, h - 62], [0.03, h - 27], [0.15, h - 5 + s], [0.5, h - s * 0.6], [0.84, h - 3 - s], [0.97, h - 29], [1, h - 62]].map(([t, y]) => [x + w * t, y]);
  return `M${x} ${y1} L${x} ${h - 62} ${axSmooth(pts)} L${x + w} ${y1} Z`;
}
// 위쪽 반원: 사업 재설계와 업무 재설계, 가운데 전략 의도. fs는 질문 글자 크기, plain은 번호와 의제 이름만 싣는 휴대전화용이다.
function axHalf(fs, plain) {
  const F = window.AX_FRAMEWORK, k = fs / 27;
  let g = "";
  for (let i = 0; i < 8; i++) {
    const [a1, a2] = axCell(i), course = Boolean(F.courseScope[i]);
    const [x, y] = axPolar(i === 2 || i === 5 ? 637 : 627, (a1 + a2) / 2);
    g += `<g class="axm-cell ${axTone(F.questions[i].role)}" role="img" aria-label="${axNum(i)} ${pageText(F.questions[i].title)}${course ? " (워크숍 범위)" : ""}"><path d="${axDaub(515, a1 + 0.35, a2 - 0.35, i)}"/>${axGlint(a1)}${plain ? axText(x, y + 24, [axNum(i)], "axm-no", 0) : axText(x, y - 48 * k, [axNum(i)], "axm-no", 0) + axText(x, y - 7 * k, axBreaks[i], "axm-q", 35 * k)}</g>`;
  }
  if (plain) return `${g}<path class="axm-pink" d="M287 881 A513 513 0 0 1 1313 881 Z"/><path class="axm-line" d="M800 368 V646"/><path class="axm-core" d="M565 881 A235 235 0 0 1 1035 881 Z"/>${axRoleText(540, 664, "사업 재설계", "axm-role", 58)}${axRoleText(1060, 664, "업무 재설계", "axm-role", 58)}${axText(800, 820, ["전략 의도"], "axm-core-t", 0)}`;
  g += `<path class="axm-ivory" d="M287 881 A513 513 0 0 1 1313 881 Z"/><path class="axm-pink" d="M400 881 A400 400 0 0 1 1200 881 Z"/><path class="axm-line" d="M800 368 V646 M437.300 518.300 L517.200 598.200 M1162.700 518.300 L1082.800 598.200"/><path class="axm-core" d="M565 881 A235 235 0 0 1 1035 881 Z"/>`;
  g += axText(378, 698, ["고객", "가치"], "axm-area", 35) + axText(625, 452, ["고객", "접점"], "axm-area", 35) + axText(970, 452, ["업무 위임과", "판단 기준"], "axm-area", 33) + axText(1222, 686, ["업무", "실행과", "개선"], "axm-area", 31);
  g += axRoleText(608, 654, "사업 재설계", "axm-role", 38) + axRoleText(992, 654, "업무 재설계", "axm-role", 38) + axText(568, 688, ["Agent as a", "Customer"], "axm-en", 27) + axText(1032, 688, ["Agent as a", "Worker"], "axm-en", 27);
  return g + axText(800, 687, ["Strategic Intent"], "axm-core-en", 0) + axText(800, 738, ["전략 의도"], "axm-core-t", 0) + `<path class="axm-core-line" d="M762 755 H838"/>` + axText(800, 788, ["우리 조직은 AI로", "누구의 어떤 문제를 풀고,", "무엇을 얼마나 개선할까?"], "axm-core-q", 35);
}
// 아래쪽 의제 하나(r은 2 또는 3). 분홍 이름 띠와 핵심 과제 띠 밑에 물감 네 칸을 붙인다.
function axGroup(r, x, w, y, fs, plain) {
  const F = window.AX_FRAMEWORK, [name, , pairs] = F.roles[r], k = fs / 27, tone = axTone(name), size = plain ? 58 : 38;
  const gap = 9, cw = (w - gap * 3) / 4; // 물감 네 칸의 너비는 모두 같다.
  const cx = x + w / 2, pw = size * 1.35, nw = size * 4.95, left = cx - (pw + size * 0.3 + nw) / 2;
  const up = y - size * 1.1, dn = y + (plain ? 28 : 19), rr = 20; // 이름 띠는 반원의 의제 칸과 같은 분홍이다.
  let g = `<path class="axm-pink" d="M${x} ${dn} V${up + rr} Q${x} ${up} ${x + rr} ${up} H${x + w - rr} Q${x + w} ${up} ${x + w} ${up + rr} V${dn} Z"/><g class="axm-role"><rect class="ax-pill ${tone}" x="${left.toFixed(1)}" y="${(y - size * 0.8).toFixed(1)}" width="${pw}" height="${size * 0.86}" rx="${size * 0.43}"/><text class="ax-pill-n" text-anchor="middle" x="${(left + pw / 2).toFixed(1)}" y="${(y - size * 0.14).toFixed(1)}" font-size="${size * 0.6}">${axRoman[name]}</text><text x="${(left + pw + size * 0.3).toFixed(1)}" y="${y}">${name}</text></g>`;
  const top = y + (plain ? 28 : 19), strip = plain ? 0 : 44 * k, y1 = top + strip, y2 = y1 + (plain ? 150 : 234 * k);
  for (let j = 0; j < 4; j++) {
    const i = r * 4 + j, px = x + j * (cw + gap), mid = px + cw / 2;
    g += `<g class="axm-cell ${tone}" role="img" aria-label="${axNum(i)} ${pageText(F.questions[i].title)}"><path d="${axDrip(px, cw, y1, y2, i)}"/><path class="axm-glint" d="M${px + 16} ${y1 + 26} l24 -11"/>${plain ? axText(mid, y1 + 96, [axNum(i)], "axm-no", 0) : axText(mid, y1 + 38 * k, [axNum(i)], "axm-no", 0) + axText(mid, y1 + 74 * k, axBreaks[i], "axm-q", 33 * k)}</g>`;
    if (!plain && j % 2 === 0) {
      const ax = x + (j / 2) * (w / 2);
      g += `<rect class="axm-ivory" x="${ax}" y="${top}" width="${w / 2}" height="${strip}"/>${axText(ax + w / 4, top + strip * 0.72, [pairs[j / 2][0]], "axm-area", 0)}`;
    }
  }
  return g;
}
// 나무판 한 장. 웹과 휴대전화는 반원 아래로, 슬라이드는 오른쪽으로 이어진다.
const axFoot = (y) => `V${y - 130} C1598 ${y - 30} 1570 ${y - 4} 1470 ${y} H1060 C1010 ${y} 1000 ${y - 24} 950 ${y - 24} C900 ${y - 24} 890 ${y} 840 ${y} H130 C30 ${y - 4} 2 ${y - 30} 2 ${y - 130} Z`;
const axWide = (() => {
  const pts = [];
  for (let a = -90; a <= 0; a += 3) pts.push(axPolar(798 + 136 * Math.exp(-(((a + 47) / 12) ** 2)), a));
  pts.push([1000, 82], [1500, 80], [2100, 78], [2380, 84], [2486, 116], [2532, 210], [2540, 420], [2540, 830]);
  return `M2 881 ${axSmooth(pts)} C2540 950 2500 996 2400 1004 C2100 1016 1800 1014 1560 1006 C1500 1004 1480 982 1430 982 C1380 982 1360 1004 1300 1006 C900 1016 500 1014 190 1002 C60 996 2 960 2 881 Z`;
})();
const axWood = (d) => `<path class="axm-edge" d="${d}" transform="translate(0 9)"/><path class="axm-rim" d="${d}"/>`;
function axWheel() {
  const F = window.AX_FRAMEWORK;
  if (!F) return "";
  const grain = `<path class="axm-grain" d="M36 800 A766 766 0 0 1 150 470 M420 214 A766 766 0 0 1 640 142"/>`;
  const svg = (cls, box, inner) => `<svg class="${cls}" viewBox="${box}" role="group" aria-label="4대 의제와 16가지 질문, 가운데에 전략 의도">${inner}</svg>`;
  const web = svg("axm-web", "0 62 1600 1252", axWood(`${axRimPath} ${axFoot(1298)}`) + grain + axHole + axHalf(27) + axGroup(2, 44, 742, 944, 27) + axGroup(3, 814, 742, 944, 27));
  const deck = svg("axm-wide", "0 62 2544 968", axWood(axWide) + grain + axHole + axHalf(31) + axGroup(2, 1672, 824, 166, 31) + axGroup(3, 1672, 824, 592, 31));
  const phone = svg("axm-small", "0 62 1600 1196", axWood(`${axRimPath} ${axFoot(1242)}`) + grain + axHole + axHalf(27, true) + axGroup(2, 44, 742, 976, 27, true) + axGroup(3, 814, 742, 976, 27, true));
  let n = 0;
  const list = F.roles.map(([name, , pairs]) => `<section class="${axTone(name)}"><h4>${axRole(name)}</h4><div>${pairs.map(([area, ...qs]) => `<div><h5>${pageText(area)}</h5>${qs.map((q) => `<p><b>${axNum(n++)}</b><span>${pageText(q)}</span></p>`).join("")}</div>`).join("")}</div></section>`).join("");
  const key = `<span class="axm-key"><i></i>워크숍 범위: 질문 05~08</span>`;
  return `<div class="ax-map"><figure class="axm"><div class="axm-title"><b>에이전트 경영 팔레트</b><span>Agentic Management Palette</span></div>
  ${web}${deck}${phone}
  <div class="axm-list"><div class="axm-intent"><p><b>전략 의도</b>우리 조직은 AI로 누구의 어떤 문제를 풀고, 무엇을 얼마나 개선할까?</p>${key}</div>${list}</div>
  <figcaption>${key}<span>© axroasting.com</span></figcaption></figure></div>`;
}
// 설명 섹션 옆에 붙는 축소 도표. 테라코타 채움은 그 절이 설명하는 부분이다.
const axMiniText = {
  core: "전략 의도",
  roles: "4대 의제, 8가지 과제",
  course: "질문 05~08",
  rest: "나머지 열두 질문",
};
function axMini(focus) {
  const F = window.AX_FRAMEWORK;
  if (!F) return "";
  // 의제 색은 큰 도표와 같다. r0 블루, r1 테라코타, r2 초록, r3 자주다.
  const tone = (i) => " r" + (i >> 2);
  const lit = (i) => focus === "roles" || (focus === "course" && F.courseScope[i]) || (focus === "rest" && !F.courseScope[i]);
  let g = `<path class="axm-rim" d="${axRimPath} V1130 C1598 1230 1570 1258 1470 1262 H1060 C1010 1262 1000 1240 950 1240 C900 1240 890 1262 840 1262 H130 C30 1258 2 1230 2 1130 Z"/>${axHole}`;
  for (let i = 0; i < 8; i++) {
    const [x, y] = axPolar(625, -78.75 + i * 22.5);
    g += `<path class="${lit(i) ? "on" + tone(i) : ""}" d="${axArc(500, 750, ...axCell(i))}"/><text class="${lit(i) ? "on" : ""}" x="${x.toFixed(1)}" y="${(y + 22).toFixed(1)}" text-anchor="middle">${axNum(i)}</text>`;
  }
  // 안쪽은 핵심 과제 고리와 의제, 아래쪽은 의제마다 질문 네 칸이다. 큰 도표의 선 구분과 같다.
  for (let k = 0; k < 4; k++) g += `<path d="${axArc(390, 500, -90 + k * 45, -45 + k * 45)}"/>`;
  g += `<path d="${axArc(235, 390, -90, 0)}"/><path d="${axArc(235, 390, 0, 90)}"/><path class="${focus === "core" ? "on core" : ""}" d="M565 881 A235 235 0 0 1 1035 881 Z"/>`;
  for (let i = 8; i < 16; i++) {
    const x = 50 + (i - 8) * 185 + (i > 11 ? 20 : 0);
    g += `<rect class="${lit(i) ? "on" + tone(i) : ""}" x="${x}" y="930" width="185" height="270"/><text class="${lit(i) ? "on" : ""}" x="${x + 92}" y="1090" text-anchor="middle">${axNum(i)}</text>`;
  }
  return `<figure class="ax-mini" aria-hidden="true"><svg viewBox="0 62 1600 1206">${g}</svg><figcaption>${pageText(axMiniText[focus] || "")}</figcaption></figure>`;
}
// 워크숍에서 다루는 네 질문
function axScope() {
  const F = window.AX_FRAMEWORK;
  if (!F) return "";
  return `<ol class="ax-scope">${Object.keys(F.courseScope).map(Number).map((i) => `<li><b>${axNum(i)}</b><div><small>${pageText(F.questions[i].area)}</small><h3>${pageText(F.questions[i].title)}</h3></div></li>`).join("")}</ol>`;
}
// 에이전트 업무 캔버스: 6단계와 3개의 개선 루프. 질문마다 답하는 단계를 묶는다.
// 묶음마다 [질문들 [번호(0부터), 줄바꿈], 단계들 [번호, 이름, 산출물]]. 줄을 이어 붙이면 AX_FRAMEWORK의 질문과 같아야 한다.
const axFlow = [
  [[[4, ["어떤 일부터", "에이전트에게 위임할까?"]]], [[1, "선정", ["맡길 업무 하나"]]]],
  [[[5, ["어떤 경험과 판단 기준을", "조직에 남길까?"]]], [[2, "증류", ["직무기술서"]]]],
  [[[6, ["사람과 에이전트는 언제,", "어떻게 일을 주고받을까?"]]], [[3, "채용", ["작업 지침(스킬)"]], [4, "실행", ["수습 일지"]]]],
  [[[7, ["성과를 어떻게 검증하고,", "무엇을 바꿀까?"]]], [[5, "검증", ["검수 에이전트", "시험 결과"]], [6, "개선", ["운영 계획서"]]]],
];
// 처음 보는 사람을 위한 단계 풀이. 단계 이름 바로 아래에 적는다.
const axGloss = { 1: "맡길 업무 고르기", 2: "머릿속 판단 기준 꺼내기", 3: "작업 순서 정하기", 4: "1주 동안 돌리기", 5: "결과 따로 검사하기", 6: "돌아갈 단계 정하기" };
const axLoops = [
  ["fix", "교정 루프", "이번 결과물만 잘못됐다면", "다시 실행한다", "규칙은 맞는데 이번 한 번만 결과가 어긋났습니다. 빠진 자료를 채우고 같은 스킬로 다시 실행합니다.", "기사 원문 하나가 열리지 않아 요약이 비었습니다. 링크를 바꿔 같은 날짜로 다시 실행합니다."],
  ["revise", "개정 루프", "일하는 규칙이 잘못됐다면", "다시 설계한다", "같은 오류가 되풀이됩니다. 결과를 손으로 고치지 않고, 스킬에 적힌 순서와 조건을 고칩니다.", "같은 사건을 다룬 기사가 화요일과 목요일에 겹쳤습니다. 스킬에 중복을 걷어 내는 순서를 추가합니다."],
  ["reflect", "성찰 루프", "판단의 기준이 잘못됐다면", "다시 증류한다", "규칙대로 했는데도 결과가 쓸모없습니다. 어떤 결과가 좋은 결과인지부터 다시 묻고 직무기술서를 고칩니다.", "브리핑은 기준을 모두 지켰지만 경영회의에서 쓰이지 않았습니다. 어떤 뉴스가 결정에 필요한지 팀장에게 다시 묻습니다."],
];
// 01강 반원을 줄인 그림. 칸이 작아 번호만 싣고, 이 캔버스가 다루는 05~08만 진하게 둔다. 좌표계는 axWheel()과 같다.
function axSmallWheel() {
  const F = window.AX_FRAMEWORK;
  let g = `<path class="axm-rim" d="${axLip}"/><path class="axm-rim" d="${axRimPath}"/>${axHole}`;
  for (let i = 0; i < 8; i++) {
    const [x, y] = axPolar(586, -78.75 + i * 22.5), on = F.courseScope[i] ? " on" : "";
    g += `<path class="axl-cell${on}" d="${axArc(420, 737, ...axCell(i))}"/>${axText(x, y + 46, [axNum(i)], "axl-cn" + on, 0)}`;
  }
  return g + `<path class="axl-half" d="${axArc(200, 420, -90, 0)}"/><path class="axl-half" d="${axArc(200, 420, 0, 90)}"/><path class="axl-core" d="M600 881 A200 200 0 0 1 1000 881 Z"/>`;
}
// 루프 이름 앞에 붙는 알약 이름표. 교정 A, 개정 B, 성찰 C이고 도식, 설명, 카드, 표가 함께 쓴다.
// 단계 번호의 색인표. 질문 번호(물감)와 헷갈리지 않게 네모난 표에 「1단계」로 적는다.
const axStageNo = (no) => `<i>${no}<small>단계</small></i>`;
const axKey = { fix: "A", revise: "B", reflect: "C" };
const axLoopName = (cls, name) => `<b class="fill"><i>${axKey[cls]}</i>${pageText(name)}</b>`;
// 붓으로 한 번 그은 자국. 오른쪽 끝이 갈라진다.
const axStroke = (x, y, w, h) => `M${x + 5} ${y + 3} C${x + w * 0.3} ${y - 3} ${x + w * 0.7} ${y + 3} ${x + w - 6} ${y} l7 ${h * 0.14} l-9 ${h * 0.12} l12 ${h * 0.17} l-10 ${h * 0.17} l7 ${h * 0.15} l-9 ${h * 0.22} C${x + w * 0.7} ${y + h + 3} ${x + w * 0.3} ${y + h - 4} ${x + 3} ${y + h} C${x - 4} ${y + h * 0.7} ${x + 3} ${y + h * 0.4} ${x + 5} ${y + 3} Z`;
// 「에이전트 업무 캔버스」. 이젤에 올린 캔버스를 칸으로 나눈다. 위에서부터 이름과 전략 의도, 질문, 단계와 산출물, 되돌아가는 루프, 루프마다 언제 도는지다.
function axCanvas() {
  const F = window.AX_FRAMEWORK;
  if (!F) return "";
  const X = 14, R = 1106, T = 26, Q = 154, S = 242, L = 446, G = 574, B = 664;
  const cols = [X, 259, 504, 655, 806, 957, R]; // 단계 여섯 칸의 경계. 선정과 증류는 질문 하나를 통째로 싣도록 넓다
  const mid = (no) => (cols[no - 1] + cols[no]) / 2;
  let qs = "", steps = "", no0 = 1;
  axFlow.forEach(([list, stages]) => {
    const left0 = cols[no0 - 1];
    list.forEach(([q, lines], i) => {
      const y = (Q + S) / 2, left = left0 + i * 246, x = left + 36;
      if (i) qs += `<path class="axc-rule thin" d="M${left} ${Q + 14} V${S - 14}"/>`;
      qs += `${axPaint(x, y, 20, 19, q + 1, `axp-p r1${q % 4 > 1 ? " b" : ""}`)}${axText(x, y + 7, [axNum(q)], "axc-qn", 0)}<text class="axc-qt">${lines.map((t, j) => `<tspan x="${left + 65}" y="${y - 6 + j * 26}">${pageText(t)}</tspan>`).join("")}</text>`;
    });
    if (no0 > 1) qs += `<path class="axc-rule" d="M${left0} ${Q} V${S}"/>`;
    stages.forEach(([no, name, outs]) => {
      const x = cols[no - 1], w = cols[no] - x;
      if (no > 1) steps += `<path class="axc-rule" d="M${x} ${S} V${L}"/><path class="axc-tip" d="M${x - 8} ${S + 32} v24 l15 -12 Z"/>`;
      steps += `<path class="axc-stroke${no === 6 ? " last" : ""}" d="${axStroke(x + 14, S + 16, w - 34, 46)}"/><text class="axc-step${no === 6 ? " last" : ""}"><tspan class="n" x="${x + 24}" y="${S + 46}">${no}단계</tspan><tspan x="${x + 75}" y="${S + 48}">${name}</tspan></text><text class="axc-gl" x="${x + 17}" y="${S + 87}">${axGloss[no]}</text>`;
      // 산출물은 붙임 종이에 적는다. 두 장이면 위아래로 붙인다.
      const two = outs.length > 1, nw = w - 34, h = two ? 38 : 72, cx = x + w / 2;
      outs.forEach((o, j) => {
        const y = S + 108 + j * 48, tilt = [-1.6, 1.4, -1, 1.5, -1.3][(no + j) % 5] * (two ? 0.6 : 1);
        // 좁은 종이에서는 괄호 앞에서 줄을 나눈다
        const lines = w < 200 && o.includes("(") ? [o.slice(0, o.indexOf("(")), o.slice(o.indexOf("("))] : [o];
        steps += `<g transform="rotate(${tilt} ${cx} ${y + h / 2})"><rect class="axc-note-s" x="${cx - nw / 2 + 3}" y="${y + 4}" width="${nw}" height="${h}"/><rect class="axc-note" x="${cx - nw / 2}" y="${y}" width="${nw}" height="${h}"/>${j ? "" : `<rect class="axc-tape" x="${cx - 21}" y="${y - 7}" width="42" height="13"/>`}${axText(cx, y + h / 2 + 7 - (lines.length - 1) * 12, lines, "axc-out", 24)}</g>`;
      });
    });
    no0 += stages.length;
  });
  // 개선에서 내려와 실행(4), 채용(3), 증류(2)로 올라간다. 겹치지 않게 가까운 루프일수록 안쪽에 둔다.
  const back = axLoops.map(([cls, name], i) => {
    const to = mid(4 - i), from = mid(6) - 26 + i * 26, y = L + 38 + i * 36;
    return `<g class="axl-${cls}"><path class="axc-back" d="M${from} ${L + 5} V${y - 14} q0 14 -14 14 H${to + 14} q-14 0 -14 -14 V${L + 21}"/><path class="axc-head" d="M${to - 13} ${L + 24} h26 l-13 -21 Z"/><rect class="axc-kp" x="${to + 22}" y="${y - 29}" width="30" height="22" rx="11"/>${axText(to + 37, y - 12, [axKey[cls]], "axc-kt", 0)}<text class="axc-l" x="${to + 59}" y="${y - 11}">${name}</text></g>`;
  }).join("");
  // 맨 아래 칸. 세 루프를 언제 도는지 같은 너비로 나란히 적는다. 위 화살표가 돌아가는 위치에 맞춰 왼쪽부터 C, B, A다.
  const when = [...axLoops].reverse().map(([cls, name, cond, act], i) => {
    const w = (R - X) / 3, x = X + w * i;
    return `${i ? `<path class="axc-rule" d="M${x} ${G} V${B}"/>` : ""}<g class="axl-${cls}"><rect class="axc-kp" x="${x + 16}" y="${G + 14}" width="126" height="31" rx="3"/><rect x="${x + 24}" y="${G + 19}" width="29" height="21" rx="10.5" fill="#fff"/>${axText(x + 38.5, G + 35.5, [axKey[cls]], "axc-gk", 0)}<text class="axc-gn" x="${x + 61}" y="${G + 36.5}">${name}</text><text class="axc-gt" x="${x + 16}" y="${G + 72}">${pageText(cond)} ${pageText(act)}.</text></g>`;
  }).join("");
  const weave = `<defs><pattern id="axc-weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5 H6 M0 4.5 H6 M1.5 0 V6 M4.5 0 V6" stroke="#dccba5" stroke-width="0.7" opacity="0.32"/></pattern></defs>`;
  const tacks = [60, 240, 420, 700, 880, 1060].map((x) => `<circle cx="${x}" cy="${T - 5}" r="2.6"/>`).join("");
  const label = "에이전트 업무 캔버스. 질문 05는 1단계 선정, 06은 2단계 증류, 07은 3단계 채용과 4단계 실행, 08은 5단계 검증과 6단계 개선이 답한다. 개선에서 교정 루프는 실행으로, 개정 루프는 채용으로, 성찰 루프는 증류로 돌아간다.";
  const art = `${weave}
  <path class="axc-easel" d="M534 0 h52 v24 h-52 Z M196 ${B + 14} h38 l-18 48 h-38 Z M886 ${B + 14} h38 l18 48 h-38 Z"/>
  <rect class="axc-side" x="${X - 6}" y="${T - 10}" width="${R - X + 12}" height="${B - T + 16}" rx="3"/><g class="axc-tack">${tacks}</g>
  <rect class="axc-cloth" x="${X}" y="${T}" width="${R - X}" height="${B - T}"/><rect fill="url(#axc-weave)" x="${X}" y="${T}" width="${R - X}" height="${B - T}"/>
  <rect class="axc-ledge" x="0" y="${B + 4}" width="1120" height="20" rx="4"/>
  <path class="axc-rule" d="M${X} ${Q} H${R} M${X} ${S} H${R} M${X} ${L} H${R} M${X} ${G} H${R} M342 ${T} V${Q} M872 ${T} V${Q}"/>
  <text class="axc-title" x="30" y="86">에이전트 업무 캔버스</text><text class="axc-en" x="31" y="116">Agentic Workflow Canvas</text>
  <text class="axc-k" x="360" y="66">전략 의도</text><text class="axc-i"><tspan x="360" y="98">우리 조직은 AI로 누구의 어떤 문제를 풀고,</tspan><tspan x="360" y="128">무엇을 얼마나 개선할까?</tspan></text>
  <g transform="translate(892 30) scale(0.121)">${axSmallWheel()}</g>
  ${qs}${steps}${back}${when}`;
  // 슬라이드는 이젤의 집게와 다리를 잘라 낸 그림을 써서 캔버스를 크게 싣는다
  const svg = (cls, box) => `<svg class="axl-map ${cls}" viewBox="${box}" role="img" aria-label="${label}">${art}</svg>`;
  // 휴대전화에서는 단계 목록 오른쪽에 되돌아가는 선을 세로로 긋는다. 자리는 site.css의 .axl-ret가 정한다.
  const ret = axLoops.map(([cls]) => `<li class="axl-ret axl-${cls}" aria-hidden="true"><i>${axKey[cls]}</i></li>`).join("");
  return `<figure class="axl axc">${svg("axc-web", `0 0 1120 ${B + 64}`)}${svg("axc-deck", `0 12 1120 ${B + 14}`)}
  <div class="axl-phone"><p class="axl-phone-t"><b>에이전트 업무 캔버스</b><span>Agentic Workflow Canvas</span></p><p class="axl-phone-i"><b>전략 의도</b>우리 조직은 AI로 누구의 어떤 문제를 풀고, 무엇을 얼마나 개선할까?</p><ol>${axFlow.map(([list, stages]) => `<li>${list.map(([q, lines]) => `<p><i>${axNum(q)}</i><b>${pageText(lines.join(" "))}</b></p>`).join("")}<ul>${stages.map(([no, name, outs]) => `<li class="${no === 6 ? "last" : ""}">${axStageNo(no)}<b>${name}</b><em>${axGloss[no]}</em><span>${pageText(outs.join(", "))}</span></li>`).join("")}</ul></li>`).join("")}${ret}</ol></div>
  <ul class="axl-legend">${axLoops.map(([cls, name, when, act]) => `<li class="axl-${cls}">${axLoopName(cls, name)}<span>${when} ${act}.</span></li>`).join("")}</ul></figure>`;
}
// 단계별 할 일. 첫 도식(axCanvas)의 번호, 띠, 단계 상자, 화살표를 그대로 쓰고 하는 일과 산출물을 붙인다.
const axWork = {
  1: ["사업 기여도와 위임 가능성을 채점해 맡길 업무를 고릅니다", [["맡길 업무 하나", "#p/criteria"]]],
  2: ["담당자가 머릿속으로 하던 판단을 묻고 글로 옮깁니다", [["직무기술서", "#design"]]],
  3: ["에이전트가 따를 작업 순서와 사람에게 넘길 일을 정합니다", [["작업 지침(스킬)", "#p/l02"]]],
  4: ["1주 동안 에이전트를 실행하고 날마다 결과를 판정해 적습니다", [["수습 일지", "#p/l05"]]],
  5: ["결과를 따로 검사하는 에이전트를 만들고, 틀린 결과물로 시험합니다", [["검수 에이전트", "#p/l07"], ["시험 결과", "#p/l08"]]],
  6: ["수습 일지와 시험 결과로 유지, 확대, 중단 가운데 하나를 고르고 돌아갈 단계를 정합니다", [["운영 계획서", "#p/l09"]]],
};
function axStepMap() {
  return `<figure class="axl axs"><div class="axs-head" aria-hidden="true"><b>답할 질문</b><b>단계</b><b>하는 일</b><b>산출물</b></div>${axFlow.map(([qs, list]) => `<section class="axs-band"><div class="axs-qs">${qs.map(([q, lines]) => `<p><i>${axNum(q)}</i><b>${lines.map(pageText).join(" <br>")}</b></p>`).join("")}</div><ol>${list.map(([no, name]) => `<li><h3 class="${no === 6 ? "last" : ""}">${axStageNo(no)}${name}</h3><p>${pageText(axWork[no][0])}</p><div class="axs-out">${axWork[no][1].map(([t, href]) => `<a href="${href}">${pageText(t)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 L10 2 M3.6 2 H10 V8.4"/></svg></a>`).join("")}</div></li>`).join("")}</ol></section>`).join("")}</figure>`;
}
// 루프마다 여섯 단계를 늘어놓고 개선에서 돌아가는 길을 그린다. 돌아갈 단계는 루프 색, 다시 밟는 단계는 진하게, 손대지 않는 단계는 흐리게 둔다.
function axLoopTrack(cls, name, act, to) {
  const names = axFlow.flatMap(([, list]) => list.map(([, t]) => t));
  const cx = (n) => 40 + (n - 1) * 88;
  const box = names.map((t, i) => {
    const n = i + 1, tone = n < to ? "off" : n === to ? "to" : n === 6 ? "last" : "";
    return `<rect class="axr-box ${tone}" x="${cx(n) - 39}" y="4" width="78" height="54"/>${axText(cx(n), 40, [t], "axr-t " + tone, 0)}${i ? `<path class="axr-tip${n <= to ? " off" : ""}" d="M${cx(n) - 47.5} 24 v14 l7 -7 Z"/>` : ""}`;
  }).join("");
  const m = (cx(to) + cx(6)) / 2;
  return `<svg class="axr-track" viewBox="0 0 520 122" role="img" aria-label="${name}: 6단계 개선에서 ${to}단계 ${names[to - 1]}로 돌아간다">${box}<path class="axr-line" d="M${cx(6)} 58 V86 q0 14 -14 14 H${cx(to) + 14} q-14 0 -14 -14 V74"/><path class="axr-head" d="M${cx(to) - 11} 77 h22 l-11 -17 Z"/><rect class="axr-gap" x="${m - 70}" y="84" width="140" height="32"/>${axText(m, 109, [act], "axr-act", 0)}</svg>`;
}
function axLoopCards() {
  return `<figure class="axl axr">${axLoops.map(([cls, name, when, act, body, story], i) => {
    const cut = story.indexOf(". ") + 1;
    return `<section class="axr-band axl-${cls}"><h3>${axLoopName(cls, name)}<span>${when} ${act}</span></h3>${axLoopTrack(cls, name, act, 4 - i)}<div class="axr-say"><p>${body}</p><div class="axr-case"><p><small>가상 사례</small>${story.slice(0, cut)}</p><p class="do"><small>고치는 일</small>${story.slice(cut + 1)}</p></div></div></section>`;
  }).join("")}</figure>`;
}
// 워크숍 뒤에 이어서 고민할 의제마다 먼저 검토할 때를 적는다
const axWhen = {
  "사업 재설계": "고객이 에이전트로 상품을 비교하고 주문하기 시작하면 우선 검토합니다.",
  "조직 재설계": "에이전트에 위임한 업무가 두 팀 이상으로 확대되면 우선 검토합니다.",
  "전환 재설계": "두 번째 업무에 예산을 배정하기 전에 우선 검토합니다.",
};
function axRest() {
  const F = window.AX_FRAMEWORK;
  if (!F) return "";
  const groups = {};
  F.questions.forEach((q, i) => { if (!F.courseScope[i]) (groups[q.role] = groups[q.role] || []).push([i, q]); });
  return `<div class="ax-rest">${Object.entries(groups).map(([role, list]) => `<section><h3>${axRole(role)}</h3><p class="ax-when">${axWhen[role]}</p><ul>${list.map(([i, q]) => `${i % 2 ? "" : `<li class="area">${pageText(q.area)}</li>`}<li><b>${axNum(i)}</b><span>${pageText(q.title)}</span></li>`).join("")}</ul></section>`).join("")}</div>`;
}
// 팔레트 앞 장: 회사의 질문, 경영진의 고민, 그 고민이 이어지는 네 의제. 슬라이드도 같은 조각을 쓴다.
// 말풍선은 몸통과 꼬리를 한 선으로 그린다. 글 크기에 맞춰 늘어나도 선 굵기는 그대로다. 줄바꿈은 데이터의 \n을 따른다.
const axBubble = `<svg viewBox="0 0 300 122" preserveAspectRatio="none" aria-hidden="true"><path d="M150 2 C254 2 298 15 298 50 C298 85 254 98 150 98 C130 98 114 97.600 99 96.600 C86 108 64 117 36 119.500 C50 111 57 102 58 92.500 C20 86 2 72 2 50 C2 15 46 2 150 2 Z"/></svg>`;
const axVoices = (w) => `<ul class="aw-voices">${w.voices.map((t) => `<li>${axBubble}<span>${pageText(t)}</span></li>`).join("")}</ul>`;
const axCxo = (w) => `<dl class="aw-cxo">${w.cxo.map(([who, q]) => `<div><dt>${pageText(who)}</dt><dd>${pageText(q)}</dd></div>`).join("")}</dl>`;
const axBridge = (w) => `<div class="aw-bridge"><p class="aw-answer">${pageText(w.answer)}</p><ul>${w.map.map(([role, who, no]) => `<li><b>${axRole(role)}</b><span>${pageText(who)}</span><small>${pageText(no)}</small></li>`).join("")}</ul></div>`;
const axWhy = (w) => `<div class="aw-top">${axVoices(w)}<div><h3 class="aw-h">${pageText(w.cxoTitle)}</h3>${axCxo(w)}</div></div>${axBridge(w)}`;
function layersDiagram(l) {
  const box = (b, cls) => `<div class="${cls}"><small>${pageText(b.who)}</small><b>${pageText(b.t)}</b><span>${pageText(b.d)}</span><em>${pageText(b.when)}</em></div>`;
  return `<figure class="dg-layers">${box(l.source, "dg-src")}<p class="dg-arrow">${pageText(l.arrow)}</p><div class="dg-outer"><div class="dg-outer-head"><small>${pageText(l.outer.who)}</small><b>${pageText(l.outer.t)}</b><em>${pageText(l.outer.when)}</em></div>${box(l.inner, "dg-inner")}<ul>${l.outer.chips.map((t) => `<li>${pageText(t)}</li>`).join("")}</ul></div></figure>`;
}
function pairsDiagram(d) {
  return `<figure class="dg-pairs"><figcaption><span>${pageText(d.head[0])}</span><span></span><span>${pageText(d.head[1])}</span></figcaption>${d.rows
    .map(([from, to, how]) => `<div class="dg-pair"><s>${pageText(from)}</s><i aria-hidden="true">→</i><div><b>${pageText(to)}</b>${how ? `<small>${pageText(d.head[2])} · ${pageText(how)}</small>` : ""}</div></div>`)
    .join("")}</figure>`;
}
function stackDiagram(d) {
  return `<figure class="dg-stack">${d.label ? `<figcaption>${pageText(d.label)}</figcaption>` : ""}${d.items
    .map(([t, when, body], i) => `<div class="dg-tier t${i + 1}"><b>${pageText(t)}</b><span>${pageText(body)}</span><em>${pageText(when)}</em></div>`)
    .join("")}</figure>`;
}
function fileDiagram(d) {
  return `<figure class="dg-file"><figcaption>${pageText(d.label || "")}</figcaption><div class="dg-file-box"><div class="dg-file-head">${pageText(d.name)}</div>${d.zones
    .map((z) => `<section><h4>${pageText(z.zone)}</h4>${z.rows
      .map(([key, from, check]) => `<div class="dg-file-row"><code>${pageText(key)}</code><span>← ${pageText(from)}</span><em>${pageText(check)}</em></div>`)
      .join("")}</section>`)
    .join("")}</div></figure>`;
}
// 팔레트의 엄지 구멍. 매트릭스와 채점표가 함께 쓴다.
const fmHole = `<svg class="fm-hole" viewBox="0 0 120 170" aria-hidden="true"><g transform="rotate(38 60 85)"><ellipse class="axm-hole-in" cx="60" cy="85" rx="44" ry="68"/><ellipse class="axm-hole" cx="64" cy="89" rx="38" ry="61"/></g></svg>`;
const fmHoleRound = `<svg class="fm-hole" viewBox="0 0 100 100" aria-hidden="true"><circle class="axm-hole-in" cx="50" cy="50" r="48"/><circle class="axm-hole" cx="53" cy="53" r="42"/></svg>`;
// 한 페이지에 나무판이 여럿일 때 판마다 윤곽을 달리한다(강의 커리큘럼). 넓은 화면에서만 그리고, 휴대폰과 슬라이드는 design.css의 테두리를 쓴다.
// lobe 아래로 처진 판, kidney 오른쪽을 베어 문 판, slab 네모판, wave 어깨가 깎인 판, paddle 손잡이 달린 판. [viewBox, 윤곽, 구멍]
const boardShapes = {
  lobe: ["0 0 1126 490", "M70 6C330 -2 760 14 1040 5C1100 4 1122 40 1121 110C1116 220 1125 320 1119 390C1108 470 1010 486 880 485C740 484 700 430 570 424C420 418 240 432 110 425C40 421 6 418 6 350C11 250 1 150 8 80C14 30 30 8 70 6Z", fmHole],
  kidney: ["0 0 1126 495", "M80 6C360 -2 700 12 960 5C1060 4 1122 60 1121 160C1120 250 1096 262 1060 280C1008 308 1006 352 1044 380C1086 412 1070 488 960 489C700 494 360 483 90 490C34 490 6 478 6 400C11 280 1 170 7 90C10 34 34 8 80 6Z", fmHole],
  slab: ["0 0 1126 305", "M30 6L1094 4Q1121 5 1121 30L1119 272Q1119 299 1094 299L164 298C136 298 138 246 100 246C62 246 66 298 38 298C14 298 6 290 6 268L5 32Q5 6 30 6Z", fmHoleRound],
  wave: ["0 0 1126 495", "M50 24C180 -4 330 2 480 12C640 22 780 2 900 5C974 7 1004 28 1005 96C1006 164 1032 178 1068 200C1112 226 1122 284 1121 350C1119 450 1060 490 960 489C800 487 700 494 540 490C360 485 220 494 80 489C24 487 5 470 6 410C10 300 1 190 7 100C9 52 20 32 50 24Z", fmHole],
  paddle: ["0 0 1126 428", "M160 6C460 2 780 8 1060 5C1106 5 1121 24 1120 66C1123 160 1118 270 1121 356C1121 404 1104 422 1060 422C760 425 460 419 166 422C126 422 112 404 113 362L113 312C113 276 78 286 44 282C-6 276 -6 152 44 146C78 142 113 152 113 116L112 64C112 24 126 6 160 6Z", fmHole],
};
const boardShape = (name) => {
  const [box, d, hole] = boardShapes[name];
  return `<svg class="pb-shape" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>${hole}`;
};
// 업무 선정 프레임워크. 여섯 항목의 점수별 기준표와 본격 위임 조건이다.
function frameFigure(f) {
  const cols = [0, 1, 2, 3, 4];
  const body = f.axes
    .map((axis, a) => `<tbody>${axis.rows
      .map(([name, ask, levels], i) => `<tr>${i ? "" : `<th class="sc-axis" scope="rowgroup" rowspan="${axis.rows.length}">${pageText(axis.name)}<small>${axis.max}점</small><span>${pageText(axis.ask)}</span></th>`}<th class="sc-item" scope="row"><b>${pageText(name)}<i>${levels.length - 1}점</i></b><span>${pageText(ask)}</span></th>${cols
        .map((n) => (levels[n] ? `<td data-head="${n}점"${n === levels.length - 1 ? ' class="top"' : ""}><button type="button" data-score="${a}-${i}-${n}" aria-pressed="false" aria-label="${pageText(name)} ${n}점, ${pageText(levels[n])}">${pageText(levels[n])}</button></td>` : `<td class="none" aria-label="해당 없음">${a === f.axes.length - 1 && i === axis.rows.length - 1 ? fmHole : ""}</td>`))
        .join("")}</tr>`)
      .join("")}</tbody>`)
    .join("");
  return `<figure class="score-fig frame-fig"><label class="sc-name"><span>업무 이름</span><input type="text" maxlength="40" autocomplete="off" data-score-name placeholder="맡기고 싶은 업무 하나"></label><table><thead><tr><th scope="col">평가 축</th><th scope="col">평가 항목</th>${cols.map((n) => `<th scope="col">${n}점</th>`).join("")}</tr></thead>${body}</table>
<div class="sc-live" hidden><div class="sc-map" aria-hidden="true">${["위임 준비", "본격 위임", "보류", "우선 실험"].map((n, i) => `<span class="c${i}" data-cell="${n}">${n}</span>`).join("")}<i class="sc-pin"></i></div><p role="status"></p><button type="button" data-score-reset aria-label="이 업무 점수 지우기">지우기</button></div></figure>`;
}
// 누르는 점수표. 업무 하나의 점수를 실행 점검표와 같은 저장소에 두고, 합계와 판정을 바로 보여 준다.
const scoreTask = 0; // 업무 세 개를 채점하던 때의 저장 키를 그대로 쓴다
// 2026-12-25에 채점 기준이 두 번 바뀌어 키를 score3으로 올렸다. 옛 기준으로 누른 점수(score-, score2-)는 읽지 않는다. 기준이 다시 크게 바뀌면 숫자를 올린다.
const scoreKey = (t, a, i) => `score3-${t}-${a}-${i}`;
function scoreState(t, f) {
  const [biz, del] = f.axes.map((axis, a) => axis.rows.map((_, i) => docChecks[scoreKey(t, a, i)]));
  const known = (l) => l.filter((n) => n !== undefined), sum = (l) => known(l).reduce((x, y) => x + y, 0);
  const left = 6 - known(biz).length - known(del).length;
  const max = biz.reduce((x, n, i) => x + (n ?? f.axes[0].rows[i][2].length - 1), 0);
  // 손익 숫자를 몰라도 사업 기여도가 7점을 넘는지 정해지면 판정한다
  const high = sum(biz) >= 7 ? true : max < 7 ? false : null;
  const pass = known(del).length === 3 ? sum(del) >= 7 && del.every((n) => n >= f.axes[1].min) : null;
  const verdict = high === null || pass === null ? "" : pass ? (high ? "본격 위임" : "우선 실험") : high ? "위임 준비" : "보류";
  return { biz, del, left, verdict, pass, b: sum(biz), d: sum(del), profitOnly: left === 1 && biz[0] === undefined };
}
// 점수의 위치. 매트릭스의 가운데 금이 7점이라 0~7점과 7~10점을 절반씩 나눈다.
const scorePos = (n) => Math.min(95, Math.max(5, n < 7 ? (n / 7) * 50 : 50 + ((n - 7) / 3) * 50));
// 누른 점수를 매트릭스에 표시한다. 채점표 아래 작은 매트릭스에서는 점이 움직이고, 첫 장의 큰 매트릭스에는 판정된 칸에 업무 이름표가 붙는다.
function paintMatrix(fig, s) {
  const pin = fig.querySelector(".sc-pin");
  // 합계가 7점이어도 2점에 못 미친 기준이 있으면 왼쪽 칸이므로 금을 넘지 않는다
  pin.style.left = Math.min(scorePos(s.d), s.pass === false ? 44 : 95) + "%";
  pin.style.top = 100 - (s.b < 7 ? Math.min(scorePos(s.b), 42) : Math.max(scorePos(s.b), 58)) + "%";
  if (s.d >= 7 && s.pass !== false) pin.style.left = Math.max(scorePos(s.d), 56) + "%";
  fig.querySelector(".sc-map").classList.toggle("done", !!s.verdict);
  fig.querySelectorAll(".sc-map [data-cell]").forEach((c) => c.classList.toggle("here", c.dataset.cell === s.verdict));
  document.querySelectorAll("main .fit-matrix .fm-cell").forEach((c) => {
    const here = !!s.verdict && c.querySelector("h3").textContent === s.verdict;
    c.classList.toggle("here", here);
    c.querySelector(".fm-mine").textContent = here ? (docChecks["scorename-" + scoreTask] || "").trim() || "내 업무" : "";
  });
}
function paintScore(fig = document.querySelector("main .frame-fig")) {
  if (!fig) return;
  const f = window.AX_PAGES.criteria.sections.find((s) => s.frame).frame;
  const s = scoreState(scoreTask, f);
  fig.querySelectorAll("[data-score]").forEach((b) => {
    const [a, i, n] = b.dataset.score.split("-").map(Number);
    const on = docChecks[scoreKey(scoreTask, a, i)] === n;
    b.setAttribute("aria-pressed", on);
    b.closest("td").classList.toggle("on", on);
  });
  const total = `<span><i>세로 </i>사업 기여도 <b>${s.b}점</b></span><span><i>가로 </i>위임 가능성 <b>${s.d}점</b></span>`;
  fig.querySelector(".sc-live").hidden = s.left === 6; // 누르기 전에는 결과 줄을 두지 않는다
  fig.querySelector(".sc-live p").innerHTML = s.left === 6
    ? ""
    : s.verdict
      ? `<strong>${s.verdict}</strong>${total}<span class="sc-next">${s.left ? `남은 ${s.left}개와 관계없이 정해졌습니다. ` : ""}${pageText(f.next[s.verdict])}</span>`
      : `<strong>${s.left}개 남았습니다</strong>${total}${s.profitOnly ? "<span>손익 기여 점수에 따라 판정이 달라집니다. 월 순기여부터 확인합니다.</span>" : ""}`;
  paintMatrix(fig, s);
  const name = fig.querySelector("[data-score-name]"), saved = docChecks["scorename-" + scoreTask] || "";
  if (name.value !== saved) name.value = saved;
  fig.querySelector("[data-score-reset]").hidden = s.left === 6;
}
document.addEventListener("input", (e) => {
  if (!e.target.matches?.("main [data-score-name]")) return;
  docChecks["scorename-" + scoreTask] = e.target.value;
  try {
    localStorage.setItem(docCheckKey, JSON.stringify(docChecks));
  } catch {}
  paintScore();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("main .frame-fig :is([data-score], [data-score-reset])");
  if (!b) return;
  if (b.dataset.score) {
    const [a, i, n] = b.dataset.score.split("-").map(Number), k = scoreKey(scoreTask, a, i);
    if (docChecks[k] === n) delete docChecks[k];
    else docChecks[k] = n;
  } else {
    Object.keys(docChecks).filter((k) => k.startsWith(`score3-${scoreTask}-`)).forEach((k) => delete docChecks[k]);
    document.querySelector("main [data-score]").focus({ preventScroll: true });
  }
  try {
    localStorage.setItem(docCheckKey, JSON.stringify(docChecks));
  } catch {}
  paintScore();
});
// 업무 후보의 네 칸. 세로는 빈도, 가로는 판단 기준이라 어떤 업무든 한 칸에만 들어간다. 순서는 왼쪽 위부터 읽는 순서다.
const findCells = [["먼저 맡길 일", "자주 하고, 기준이 명확하다"], ["기준부터 적을 일", "자주 하고, 기준이 머릿속에 있다"], ["나중에 맡길 일", "가끔 하고, 기준이 명확하다"], ["사람이 계속할 일", "가끔 하고, 기준이 머릿속에 있다"]];
// 업무 지도. 부서 아홉의 업무 예시다. 칸을 누르면 O*NET 원문과 출처가 나오고, 우리 회사에서 해당하는 칸을 골라 후보로 적는다.
function workmapFigure({ rows }) {
  return `<figure class="wm-fig" data-dept="0"><div class="wm-depts" role="group" aria-label="부서 고르기">${rows.map(([d], r) => `<button type="button" data-wm-dept="${r}" aria-pressed="${!r}">${pageText(d)}</button>`).join("")}</div><table><thead><tr><th scope="col">부서</th><th scope="col" class="paint" colspan="4">${fmDaub(0)}<span>업무 예시</span></th></tr></thead><tbody>${rows
    .map(([d, cells], r) => `<tr class="${r ? "" : "cur"}"><th scope="row">${pageText(d)}</th>${cells.map(([ko], c) => `<td><button type="button" data-wm="${r}-${c}" aria-pressed="false">${pageText(ko)}</button></td>`).join("")}</tr>`)
    .join("")}</tbody></table><div class="wm-live" role="status" hidden></div><figcaption><small lang="en">This page includes information from the <a href="https://www.onetcenter.org/database.html" target="_blank" rel="noopener">O*NET 31.1 Database</a> by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> license. O*NET® is a trademark of USDOL/ETA. AX Roasting has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.</small></figcaption></figure>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("main .wm-fig :is([data-wm], [data-wm-dept], [data-wm-add])");
  if (!b) return;
  const fig = b.closest(".wm-fig"), live = fig.querySelector(".wm-live");
  const { occ, rows } = window.AX_PAGES.find.sections.find((s) => s.workmap).workmap;
  if (b.dataset.wmDept) {
    fig.querySelectorAll("[data-wm-dept]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    fig.querySelectorAll("tbody tr").forEach((x, r) => x.classList.toggle("cur", r === Number(b.dataset.wmDept)));
    fig.querySelectorAll("[data-wm]").forEach((x) => x.setAttribute("aria-pressed", false));
    live.hidden = true;
    return;
  }
  const [r, c, q] = (b.dataset.wm || b.dataset.wmAdd).split("-").map(Number), [ko, code, en] = rows[r][1][c];
  if (b.dataset.wmAdd) {
    const old = findName(q), from = findCells.findIndex((_, i) => findName(i) === ko);
    if (old && old !== ko && !confirm(`「${findCells[q][0]}」 칸에 이미 「${old}」 업무가 있습니다. 「${ko}」 업무로 바꿀까요?`)) return;
    // 한 업무는 한 칸에만 둔다. 다른 칸에 적혀 있으면 그 칸을 비운다
    [[from, ""], [q, ko]].filter(([i]) => i >= 0).forEach(([i, v]) => {
      const input = document.querySelector(`main [data-find="${i}"]`);
      input.value = v;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  } else {
    fig.querySelectorAll("[data-wm]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }
  const at = findCells.findIndex((_, i) => findName(i) === ko), added = at >= 0;
  live.hidden = false;
  live.innerHTML = `<div><strong>${pageText(ko)}</strong><p>출처: 미국 노동부 O*NET, <a href="https://www.onetonline.org/link/details/${code}.00" target="_blank" rel="noopener">${pageText(occ[code])}(${code})</a></p><details><summary>영어 원문 보기</summary><q lang="en">${pageText(en)}</q></details></div><p class="wm-ask">${added ? `「${findCells[at][0]}」 칸에 적었습니다. 다른 업무를 더 눌러도 됩니다.` : "우리 회사에서는 어느 칸에 들어갑니까?"}</p><div class="wm-quad" role="group" aria-label="후보를 적을 칸">${findCells.map(([n, d], i) => `<button type="button" data-wm-add="${r}-${c}-${i}" aria-pressed="${i === at}">${n}<small>${d}</small></button>`).join("")}</div>${added ? `<button type="button" class="cta" data-jump="${fig.closest("section").nextElementSibling.id}">후보 다듬기로 ↓</button>` : ""}`;
  if (b.dataset.wmAdd) live.querySelector('[data-wm-add][aria-pressed="true"]').focus({ preventScroll: true });
});
// 업무 후보 판. 네 칸에 적은 후보 가운데 하나를 고르면 채점표의 업무 이름(scorename)으로 넘어간다.
// 마지막 칸은 사람이 계속할 일이라 고르기 단추를 두지 않는다. 좁은 화면에서는 축을 숨기고 칸마다 조건을 적는다.
function findFigure({ cols, rows, cells }) {
  const axis = ([t, d], cls) => `<div class="ff-axis ${cls}"><strong>${pageText(t)}</strong><span>${pageText(d)}</span></div>`;
  const cell = ([next, eg], i) => `<section class="ff-cell f${i}">${fmDaub(i)}<h3>${findCells[i][0]}</h3><b class="ff-when">${findCells[i][1]}</b><p>${pageText(next)}</p><small>예: ${pageText(eg)}</small><div><input type="text" maxlength="40" autocomplete="off" data-find="${i}" aria-label="${findCells[i][0]}, 내 업무" placeholder="내 업무 적기">${i < 3 ? `<button type="button" data-find-pick="${i}" aria-pressed="false">고르기</button>` : ""}</div></section>`;
  return `<div class="find-fig"><div class="ff-grid"><i aria-hidden="true"></i>${cols.map((c) => axis(c, "ff-col")).join("")}${rows.map((w, y) => axis(w, "ff-row") + cell(cells[y * 2], y * 2) + cell(cells[y * 2 + 1], y * 2 + 1)).join("")}</div><p class="ff-live" role="status" hidden></p></div>`;
}
// 옛 네 유형(반복, 판단, 쏠림, 미룸)에 적은 값이 엉뚱한 칸에 나오지 않게 저장 키를 find-에서 find2-로 바꿨다
const findName = (i) => (docChecks["find2-" + i] || "").trim();
function saveChecks() {
  try {
    localStorage.setItem(docCheckKey, JSON.stringify(docChecks));
  } catch {}
}
function paintFind() {
  // 후보로 적은 업무는 지도의 칸에도 표시한다
  document.querySelectorAll("main [data-wm]").forEach((b) => b.classList.toggle("added", findCells.some((_, i) => findName(i) === b.firstChild.textContent)));
  document.querySelectorAll(".find-fig").forEach((fig) => {
    const pick = docChecks.find2pick;
    fig.querySelectorAll("[data-find]").forEach((x) => {
      const i = Number(x.dataset.find), v = docChecks["find2-" + i] || "", b = fig.querySelector(`[data-find-pick="${i}"]`), on = pick === i;
      if (x.value !== v) x.value = v;
      if (b) {
        b.disabled = !v.trim();
        b.setAttribute("aria-pressed", on);
        b.textContent = on ? "골랐습니다" : "고르기";
      }
      x.closest(".ff-cell").classList.toggle("on", on);
    });
    const live = fig.querySelector(".ff-live"), name = pick === undefined ? "" : findName(pick);
    live.hidden = !name;
    live.innerHTML = name ? `<span>채점할 업무</span><strong>${pageText(name)}</strong><a class="cta" href="#p/criteria">채점하러 가기 →</a>` : "";
  });
}
document.addEventListener("input", (e) => {
  const i = e.target.dataset?.find;
  if (i === undefined) return;
  docChecks["find2-" + i] = e.target.value;
  if (docChecks.find2pick === Number(i)) {
    if (findName(i)) docChecks["scorename-" + scoreTask] = findName(i);
    else delete docChecks.find2pick;
  }
  saveChecks();
  paintFind();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-find-pick]");
  if (!b) return;
  const i = Number(b.dataset.findPick), old = (docChecks["scorename-" + scoreTask] || "").trim();
  const scored = Object.keys(docChecks).filter((k) => k.startsWith(`score3-${scoreTask}-`));
  // 다른 업무의 점수가 새 업무에 붙지 않게, 지우기 전에 묻는다
  if (scored.length && old !== findName(i)) {
    if (!confirm(`채점표에 ${old ? `「${old}」의` : "이미 매긴"} 점수가 있습니다. 점수를 지우고 「${findName(i)}」 채점을 새로 시작할까요?`)) return;
    scored.forEach((k) => delete docChecks[k]);
  }
  docChecks.find2pick = i;
  docChecks["scorename-" + scoreTask] = findName(i);
  saveChecks();
  paintFind();
});
// 매트릭스 칸의 물감. 경영 팔레트의 칸처럼 바깥 끝이 울퉁불퉁하고, 칸 크기에 맞춰 늘어난다.
const fmDaubs = [
  "M20 26C70 2 150 16 236 9C330 2 420 20 520 8C580 2 594 34 590 84C597 128 594 172 572 190C500 200 410 184 312 193C210 201 120 184 44 194C6 194 4 150 9 108C2 72 4 42 20 26Z",
  "M30 10C120 18 200 2 300 10C400 18 486 0 566 16C598 26 592 66 594 104C590 150 600 178 566 192C470 184 390 200 290 192C200 184 110 202 36 188C2 178 10 134 7 96C10 56 0 20 30 10Z",
  "M36 12C130 2 220 18 318 9C410 2 500 14 562 10C598 14 590 60 595 100C592 146 598 184 560 190C470 200 380 186 280 194C190 200 100 188 30 190C2 182 8 140 6 102C10 60 2 18 36 12Z",
  "M24 18C104 4 196 18 290 8C390 0 480 18 572 10C600 20 590 70 593 110C590 160 596 186 552 194C460 186 370 201 276 192C180 184 96 200 30 186C4 172 11 130 7 90C9 54 2 30 24 18Z",
];
// 판에 따라 물감 자국도 바꾼다. slab은 둥글게 짠 물감, wave는 끝이 갈라진 붓 자국이고, 홀수 줄은 위아래를 뒤집는다.
const boardDaubs = {
  slab: "M84 12C190 2 300 14 420 6C540 4 596 46 594 102C594 160 540 196 430 191C310 200 190 188 96 196C32 194 4 150 6 98C8 44 34 18 84 12Z",
  wave: "M26 24C150 8 330 20 566 10L544 32L595 46L564 68L598 90L568 112L592 134L556 154L582 182C400 196 190 180 34 192C10 186 22 160 8 140C18 110 2 84 14 62C8 46 12 30 26 24Z",
};
const fmDaub = (i, board) => `<svg class="fm-daub" viewBox="0 0 600 202" preserveAspectRatio="none" aria-hidden="true"><path d="${boardDaubs[board] || fmDaubs[i % fmDaubs.length]}"${boardDaubs[board] && i % 2 ? ' transform="matrix(1 0 0 -1 0 202)"' : ""}/></svg>`;
// 판정 매트릭스. 세로는 사업 기여도, 가로는 위임 가능성이고 축 이름 아래에 세 기준과 배점을 적는다. cells는 왼쪽 위부터 읽는 순서다.
function matrixFigure(m) {
  const at = [[m.hi, m.lo], [m.hi, m.hi], [m.lo, m.lo], [m.lo, m.hi]];
  const axis = (a, cls) => `<div class="fm-axis ${cls}"><h3>${pageText(a.name)} <i>${a.max}점</i></h3><p>${pageText(a.ask)}</p><ul>${a.items.map(([t, n]) => `<li>${pageText(t)}<b>${n}점</b></li>`).join("")}</ul></div>`;
  return `<figure class="score-fig fit-matrix">${fmHole}${axis(m.y, "fm-y")}<i class="fm-ay" aria-hidden="true"></i><i class="fm-ax" aria-hidden="true"></i><span class="fm-hi">${pageText(m.hi)}</span><span class="fm-lo">${pageText(m.lo)}</span>${m.cells
    .map(([t, d, cls], i) => `<div class="fm-cell c${i} ${cls}">${fmDaub(i)}<small>${pageText(m.y.name)} ${pageText(at[i][0])}, ${pageText(m.x.name)} ${pageText(at[i][1])}</small><h3>${pageText(t)}</h3><p>${pageText(d)}</p><em class="fm-mine"></em></div>`)
    .join("")}<span class="fm-xlo">${pageText(m.lo)}</span><span class="fm-xhi">${pageText(m.hi)}</span>${axis(m.x, "fm-x")}<p class="fm-note">${pageText(m.note)}</p></figure>`;
}
// 논쟁 카드. 명제(q)에 동의 여부를 고르면 카드가 뒤집혀 연구 결과가 나온다. a는 명제가 연구 근거와 맞는지(yes, no), ev는 근거의 종류와 크기다.
// 앞뒷면을 같은 칸에 겹쳐 두어 뒤집어도 높이가 변하지 않는다.
function debateCards(list) {
  return `<div class="debate">${list.map((d, i) => `<article class="db-card" data-answer="${d.a}">
<div class="db-front"><i>명제 ${i + 1}</i><h3>${pageText(d.q)}</h3><div class="db-pick"><button type="button" data-debate="yes">동의한다</button><button type="button" data-debate="no">동의하지 않는다</button></div></div>
<div class="db-back" tabindex="-1"><p class="db-verdict"><b></b><span>명제는 연구 근거와 ${d.a === "yes" ? "일치" : "불일치"}</span></p><p class="db-q">${pageText(d.q)}</p>${d.bars
    ? `<ul class="db-bars">${d.bars.map(([l, n, w]) => `<li><span>${pageText(l)}</span><b>${pageText(n)}</b><i style="width:${Number(w)}%"></i></li>`).join("")}</ul>`
    : `<strong class="db-big${d.big.length > 4 ? " long" : ""}">${pageText(d.big)}</strong>`}<small class="db-cap">${pageText(d.cap)}</small><p>${pageText(d.t)}</p><p class="db-but"><b>한계</b>${pageText(d.but)}</p><p class="db-so"><b>적용</b>${pageText(d.so)}</p><div class="db-foot"><a href="${pageText(d.url)}" target="_blank" rel="noopener">${pageText(d.by)} ↗</a><span>${pageText(d.ev)}</span><button type="button" data-debate="reset">다시 답하기</button></div></div></article>`).join("")}</div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-debate]");
  if (!b) return;
  const card = b.closest(".db-card"), pick = b.dataset.debate, open = pick !== "reset";
  card.classList.toggle("open", open);
  if (open) {
    const same = pick === card.dataset.answer;
    card.querySelector(".db-verdict b").textContent = same ? "연구와 같은 입장입니다" : "연구와 다른 입장입니다";
    card.classList.toggle("same", same);
    card.querySelector(".db-back").focus({ preventScroll: true });
  } else card.querySelector("[data-debate]").focus({ preventScroll: true });
});
// 표의 칸은 문자열이거나 { t, href, loop, tag }다. loop는 루프 색 이름표를 붙인다.
function cellText(c) {
  if (typeof c === "string") return pageText(c);
  if (Array.isArray(c)) return `<span>${c.map(cellText).join("<br>")}</span>`; // 휴대폰 표의 칸은 grid라 한 덩어리로 묶는다
  const t = c.href ? `<a href="${pageText(c.href)}">${pageText(c.t)} →</a>` : pageText(c.t);
  return c.loop ? `<span class="axl-tag axl-${c.loop}">${axLoopName(c.loop, c.tag)}</span>${t}` : t;
}
// table.wood를 주면 표를 나무 팔레트에 올린다. 값은 줄마다 첫 칸의 물감 색(t1, t2, t3)이고, 빈 문자열이면 분홍 띠다. table.board는 boardShapes의 판 모양이다.
function docBlock(s) {
  let html = "";
  if (s.p) html += `<p>${pageText(s.p)}${s.list || s.steps || s.table ? "" : citeMarks(s.cite)}</p>`;
  if (s.diagram === "harness") html += harnessDiagram();
  if (s.diagram === "jd") html += `<figure class="jd-fig">${sampleBoard()}</figure>`;
  if (s.workmap) html += workmapFigure(s.workmap);
  if (s.course) html += courseFigure(s.course);
  if (s.find) html += findFigure(s.find);
  if (s.debate) html += debateCards(s.debate);
  if (s.frame) html += frameFigure(s.frame);
  if (s.matrix) html += matrixFigure(s.matrix);
  if (s.flow) html += flowDiagram(s.flow);
  if (s.compare) html += compareDiagram(s.compare);
  if (s.loop) html += loopDiagram(s.loop);
  if (s.axwhy) html += axWhy(s.axwhy);
  if (s.axwheel) html += axWheel();
  if (s.axscope) html += axScope();
  if (s.axloops) html += axCanvas();
  if (s.axsteps) html += axStepMap();
  if (s.axloopcards) html += axLoopCards();
  if (s.axrest) html += axRest();
  if (s.layers) html += layersDiagram(s.layers);
  if (s.pairs) html += pairsDiagram(s.pairs);
  if (s.stack) html += stackDiagram(s.stack);
  if (s.file) html += fileDiagram(s.file);
  if (s.list)
    html += `<ul class="doc-list">${s.list.map((t) => `<li>${pageText(t)}</li>`).join("")}</ul>`;
  if (s.steps)
    html += `<ol class="doc-steps">${s.steps
      .map(
        ([t, body], k) =>
          `<li><span class="doc-step-num">${String(k + 1).padStart(2, "0")}</span><div><h3>${pageText(t)}</h3>${body ? `<p>${pageText(body)}</p>` : ""}</div></li>`,
      )
      .join("")}</ol>`;
  if (s.table)
    html += `<div class="doc-table${s.table.wood ? " wood" : ""}${s.table.board ? ` pb-${s.table.board}` : ""}" tabindex="0" role="region" aria-label="${pageText(s.h || "표")}">${s.table.board ? boardShape(s.table.board) : s.table.wood ? fmHole : ""}<table><thead><tr>${s.table.head
      .map((t) => `<th scope="col">${pageText(t)}</th>`)
      .join("")}</tr></thead><tbody>${s.table.rows
      .map(
        (r, i) =>
          `<tr>${r.map((c, k) => (k ? `<td data-head="${pageText(s.table.head[k] || "")}">${cellText(c)}</td>` : s.table.wood?.[i] ? `<th scope="row" class="paint ${s.table.wood[i]}">${fmDaub(i, s.table.board)}<span>${pageText(c)}</span></th>` : `<th scope="row">${pageText(c)}</th>`)).join("")}</tr>`,
      )
      .join("")}</tbody></table></div>`;
  if (s.cards) html += cardsDiagram(s.cards);
  if (s.cards2) html += cardsDiagram(s.cards2);
  if (s.box)
    html += `<div class="doc-box"><b>${pageText(s.box.label)}</b><p>${pageText(s.box.text)}</p></div>`;
  if (s.prompt)
    html += `<figure class="doc-prompt"><figcaption><span>${pageText(s.prompt.label || "프롬프트 예시")}</span><button type="button" class="prompt-copy" data-prompt-copy aria-label="지시문 복사">복사</button>${s.prompt.file ? `<button type="button" class="prompt-copy" data-prompt-file="${pageText(s.prompt.file)}" data-name="${pageText(s.prompt.name)}" data-desc="${pageText(s.prompt.description)}">md 파일로 받기</button>` : ""}</figcaption><pre>${pageText(s.prompt.text)}</pre></figure>`;
  if (s.link)
    html += `<a class="doc-link" href="${pageText(s.link.href)}">${pageText(s.link.label)} →</a>`;
  if ((s.list || s.steps || s.table) && s.cite?.length)
    html += `<p class="doc-cite-line">근거 ${citeMarks(s.cite)}</p>`;
  return html;
}
function docPage(id) {
  const p = window.AX_PAGES[id];
  const stage = p.stage;
  const ids = pageIds();
  const at = ids.indexOf(id);
  const prev = ids[at - 1],
    next = ids[at + 1];
  const parent = p.parent && window.AX_PAGES[p.parent];
  // 업무 후보 찾기와 업무 선정 기준은 증류 데이터에 들어 있지만 화면에서는 1단계 선정이다
  const pick = id === "find" || id === "criteria", stageName = pick ? "선정" : pageStageName(stage);
  const back = parent ? `#p/${p.parent}` : pick ? "#materials-pick" : stage < 5 ? `#materials-${stage < 0 ? "prep" : stage}` : "#materials-5";
  const backLabel = parent
    ? `← ${parent.title}로 돌아가기`
    : stage < 5 ? `← ${stageName} 단계로 돌아가기` : "← 처음 화면으로 돌아가기";
  const sections = p.sections || [];
  const toc = [
    p.summary ? ["doc-summary", "핵심 요약"] : null,
    ...sections.map((s, k) => ["doc-sec-" + k, s.toc || s.h, s.h]),
    p.checklist ? ["doc-check", "실행 점검표"] : null,
    p.mistakes ? ["doc-mistakes", "흔한 실수"] : null,
    p.sources ? ["doc-sources", "근거 자료"] : null,
  ].filter(Boolean);
  const chips = [
    p.schedule ? "워크숍 " + p.schedule : "",
    p.minutes ? p.minutes + "분" : "",
    ...(p.design || []).map((x) => "직무기술서 · " + x),
  ].filter(Boolean);
  const board = boardOf(id);
  const head = `<small>${stageName}　 /　 ${pageText(p.tag)}</small>
  <h1 tabindex="-1">${pageText(p.title)}${p.en ? ` <span class="title-en" lang="en">${pageText(p.en)}</span>` : ""}</h1>${p.subtitle ? `<p class="doc-subtitle">${pageText(p.subtitle)}</p>` : ""}
  ${p.lead ? `<p>${pageText(p.lead)}</p>` : ""}
  ${chips.length ? `<ul class="doc-chips">${chips.map((c) => `<li>${pageText(c)}</li>`).join("")}</ul>` : ""}${p.filmLink ? filmLink(p.filmLink) : ""}`;
  // 긴 기준 페이지는 중간에서도 바로 쓰러 갈 수 있게 한다.
  // 업무 선정 기준은 직무기술서로 건너뛰지 않고 채점부터 시작하게 한다.
  const midCta = board === "criteria" ? `<div class="mid-cta"><span>맡기고 싶은 업무 하나를 정해 채점합니다.</span><button type="button" class="cta" data-jump="doc-sec-2">채점 시작하기 ↓</button></div>` : board === "sample" && p.cta ? `<div class="mid-cta"><span>빈 판에 내 업무를 적습니다.</span><a class="cta" href="${pageText(p.cta.href)}">${pageText(p.cta.label)} →</a></div>` : "";
  const backLink = `<a class="back-design" href="${back}">${backLabel}</a>`;
  // 영상이 있는 강의(지금은 01강)는 영상을 머리 장면에 올리고 제목을 그 옆에 둔다. 좁은 화면에서는 머리 장면 아래에 놓인다. 00강은 제목 아래에 영상 단추(filmLink)만 둔다.
  const film = p.film ? filmFigure(p.film) : "";
  const onMap = ["axmap", "loop"].includes(board) && film;
  return `${onMap ? `<div class="film-on-map${board === "loop" ? " film-left" : ""}">${boardHero(board, backLink + head)}${film}</div>` : boardHero(board, backLink + head)}
  ${onMap ? "" : film}
  <div class="doc-layout">
    <nav class="doc-toc" aria-label="이 페이지의 목차"><small>목차</small>${toc
      .map(([anchor, label, full], k) => `<button type="button" data-jump="${anchor}"${full && full !== label ? ` title="${pageText(full)}"` : ""}><i>${String(k + 1).padStart(2, "0")}</i><span>${pageText(label)}</span></button>`)
      .join("")}</nav>
    ${inkDefs()}<div class="doc-body" style="--slides: '${String(toc.length).padStart(2, "0")}'">
      ${p.slides !== false ? `<div class="deck-open-bar"><button type="button" class="deck-open" data-deck-open>${deckIcon}슬라이드로 보기</button></div>` : ""}
      ${
        p.summary
          ? `<section class="doc-summary${p.summaryCards ? " doc-sec has-art" : ""}" id="doc-summary" tabindex="-1">${p.summaryCards ? artBlock("book") : ""}<h2>핵심 요약</h2><ul${p.summaryCards ? ' class="doc-summary-cards"' : ""}>${p.summary
              .map((t) => `<li>${pageText(t)}</li>`)
              .join("")}</ul></section>`
          : ""
      }
      ${p.summary ? midCta : ""}
      ${sections
        .map(
          (s, k) =>
            `<section class="doc-sec${s.slide === "diagram" ? " deck-fig-only" : ""}${s.art && !s.axmini ? " has-art" : ""}${s.axmini ? " has-mini" : ""}${s.zoom ? " has-zoom" : ""}"${s.zoom ? ` data-zoom="${pageText(s.zoom)}"` : ""} id="doc-sec-${k}" tabindex="-1">${s.axmini ? "" : artBlock(s.art)}<h2>${pageText(s.h)}</h2>${docBlock(s)}${s.axmini ? axMini(s.axmini) : ""}</section>${k || p.summary ? "" : midCta}`,
        )
        .join("")}
      ${
        p.checklist
          ? `<section class="doc-sec" id="doc-check" tabindex="-1"><h2>실행 점검표</h2><ul class="doc-checklist">${p.checklist
              .map(
                (t, k) =>
                  `<li><label><input type="checkbox" data-doc-check="${id}-${k}" ${docChecks[id + "-" + k] ? "checked" : ""}><span>${pageText(t)}</span></label></li>`,
              )
              .join("")}</ul>${p.cta?.inCheck ? `<a class="cta check-cta" href="${pageText(p.cta.href)}">${pageText(p.cta.label)} →</a>` : ""}</section>`
          : ""
      }
      ${
        p.mistakes
          ? `<section class="doc-sec" id="doc-mistakes" tabindex="-1"><h2>흔한 실수와 바로잡는 법</h2><div class="doc-mistakes">${p.mistakes
              .map(([m, f]) => `<div><p class="doc-wrong"><b>실수</b>${pageText(m)}</p><p class="doc-right"><b>바로잡기</b>${pageText(f)}</p></div>`)
              .join("")}</div></section>`
          : ""
      }
      ${
        p.sources
          ? `<section class="doc-sec doc-sources" id="doc-sources" tabindex="-1"><h2>근거 자료</h2><ol>${p.sources
              .map(
                (s, k) =>
                  `<li id="doc-src-${k + 1}" tabindex="-1"><span class="doc-src-num">${k + 1}</span><div><a href="${pageText(s.url)}" target="_blank" rel="noopener">${pageText(s.t)} ↗</a><small>${pageText([s.by, s.date].filter(Boolean).join(" · "))}</small>${s.note ? `<p>${pageText(s.note)}</p>` : ""}</div></li>`,
              )
              .join("")}</ol></section>`
          : ""
      }
      <div class="doc-pager">
        ${prev ? `<a href="#p/${prev}"><small>← 이전</small>${pageText(window.AX_PAGES[prev].title)}</a>` : "<span></span>"}
        ${next ? `<a href="#p/${next}" class="next"><small>다음 →</small>${pageText(window.AX_PAGES[next].title)}</a>` : "<span></span>"}
      </div>
      <div class="bottom"><a href="${back}">${parent ? "← " + parent.title : stage < 5 ? "← " + stageName + " 단계" : "← 처음 화면"}</a>${
        p.cta && !p.cta.inCheck ? `<a class="cta" href="${pageText(p.cta.href)}">${pageText(p.cta.label)} →</a>` : ""
      }</div>
    </div>
  </div>`;
}
// 실행 점검표의 체크 상태는 인사 파일과 따로 이 브라우저에만 저장한다.
const docCheckKey = "axroasting.pagechecks.v1";
let docChecks = {};
try {
  docChecks = JSON.parse(localStorage.getItem(docCheckKey)) || {};
} catch {}
document.addEventListener("change", (e) => {
  const k = e.target.dataset?.docCheck;
  if (!k) return;
  docChecks[k] = e.target.checked;
  try {
    localStorage.setItem(docCheckKey, JSON.stringify(docChecks));
  } catch {}
});
document.addEventListener("click", (e) => {
  const jump = e.target.closest("[data-jump]");
  if (!jump) return;
  const target = document.getElementById(jump.dataset.jump);
  if (!target) return;
  if (target.tagName === "DETAILS") target.open = true;
  (target.querySelector(":scope > summary") || target).focus({ preventScroll: true });
  target.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
});

// 스크롤 위치에 맞춰 위쪽 목차 막대의 현재 항목을 표시한다.
let docSpyFrame = 0;
function docSpy() {
  docSpyFrame = 0;
  const buttons = [...document.querySelectorAll(".doc-toc [data-jump]")];
  if (!buttons.length) return;
  const line = Math.min(160, innerHeight * 0.3);
  let current = buttons[0];
  for (const b of buttons) {
    const el = document.getElementById(b.dataset.jump);
    if (el && el.getBoundingClientRect().top - line <= 0) current = b;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = buttons[buttons.length - 1];
  buttons.forEach((b) => (b === current ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  // 목차는 위쪽 가로 막대다. 현재 항목이 막대 밖에 있으면 가로로 밀어 보이게 한다.
  const toc = current.parentElement;
  if (toc.scrollWidth > toc.clientWidth) {
    const t = toc.getBoundingClientRect(), b = current.getBoundingClientRect();
    if (b.left < t.left + 24 || b.right > t.right - 24)
      toc.scrollLeft += b.left - t.left - (t.width - b.width) / 2;
  }
}
const queueDocSpy = () => { if (!docSpyFrame) docSpyFrame = requestAnimationFrame(docSpy); };
addEventListener("scroll", queueDocSpy, { passive: true });
addEventListener("resize", queueDocSpy);
addEventListener("hashchange", () => setTimeout(queueDocSpy, 60));
new MutationObserver(queueDocSpy).observe(document.documentElement, { childList: true, subtree: true });

// 라인아트가 화면에 들어오면 펜으로 그리듯 선을 긋고, 다 그리면 작은 움직임을 시작한다.
const inkSeen = new WeakSet();
const inkObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { inkObserver.unobserve(e.target); drawInk(e.target); } });
}, { threshold: 0.35 }) : null;
function drawInk(root) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) { root.classList.add("ink-done"); return; }
  const strokes = [...root.querySelectorAll(".ink path, .ink circle, .ink-art path, .ink-art circle")];
  const groups = [...root.querySelectorAll(".ink, .ink-art")];
  let delay = 0, end = 0, current = null;
  strokes.forEach((p) => {
    const g = p.closest(".ink, .ink-art");
    if (g !== current) { current = g; delay = groups.indexOf(g) * 0.22; }
    let len = 0;
    try { len = p.getTotalLength(); } catch {}
    if (!len) return;
    const late = p.matches(".tick, .draw-late, .sig, .acc-line");
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    p.style.setProperty("--fill-delay", (delay + 0.35) + "s");
    p.getBoundingClientRect();
    const dur = Math.min(0.9, 0.25 + len / 260);
    p.style.transition = `stroke-dashoffset ${dur}s cubic-bezier(.45,.05,.3,1) ${late ? delay + 0.35 : delay}s`;
    delay += late ? 0.08 : 0.03;
    end = Math.max(end, delay + dur + (late ? 0.35 : 0));
  });
  root.classList.add("ink-drawing");
  requestAnimationFrame(() => strokes.forEach((p) => (p.style.strokeDashoffset = 0)));
  // 다 그린 뒤 점선 설정을 걷어 낸다. 남겨 두면 고리에 틈이 생기고, 전환이 멈춘 화면에서는 선이 통째로 빠진다.
  setTimeout(() => {
    strokes.forEach((p) => { p.style.transition = "none"; p.style.strokeDasharray = "none"; p.style.strokeDashoffset = "0"; });
    root.classList.add("ink-done");
  }, (end + 0.4) * 1000);
}
// 0강 큰 도표(.axm)는 선 긋기에서 뺀다. 선이 늦게 나오면 글자만 떠서 깨진 화면으로 보인다.
function watchInk() {
  document.querySelectorAll(".ink-flow, .sec-art, .ink-loop").forEach((n) => {
    if (inkSeen.has(n)) return;
    inkSeen.add(n);
    if (inkObserver) inkObserver.observe(n); else n.classList.add("ink-done");
  });
}
new MutationObserver(() => requestAnimationFrame(watchInk)).observe(document.documentElement, { childList: true, subtree: true });

// 위 흐름의 일부 칸(zoom.from~zoom.to)과 아래 카드 묶음을 펜 선 두 줄로 잇는다. 배치가 바뀌면 다시 그린다.
// 확대 선은 자로 그은 직선 대신, 펜으로 그은 듯 살짝 휘고 중간이 조금 흔들리는 선으로 그린다.
function zoomHand(x1, y1, x2, y2, side) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * side, ny = (dx / len) * side;
  const bow = Math.min(14, len * 0.035);
  const pt = (t, off) => [x1 + dx * t + nx * off, y1 + dy * t + ny * off].map((n) => n.toFixed(1)).join(" ");
  return `M${pt(0, 0)} C${pt(0.3, bow * 1.1)} ${pt(0.55, bow * 0.4)} ${pt(0.72, bow * 0.7)} S${pt(0.95, 0.6)} ${pt(1, 0)}`;
}
function drawZoom() {
  document.querySelectorAll(".doc-sec.has-zoom").forEach((sec) => {
    sec.querySelector(":scope > .zoom-lines")?.remove();
    if (matchMedia("(max-width: 760px)").matches) return;
    const items = sec.querySelectorAll(".dg-flow li, .ink-flow li");
    const cards = sec.querySelectorAll(".dg-cards article");
    const z = sec.dataset.zoom.split("-").map(Number);
    const a = items[z[0]], b = items[z[1]];
    if (!a?.offsetParent || !b || !cards.length || !cards[0].offsetParent) return; // 슬라이드에서 카드를 숨기면 선도 긋지 않는다.
    // 슬라이드 보기에서는 칸이 축소되어 있으므로 화면 좌표를 원래 크기로 되돌린다.
    const box = sec.getBoundingClientRect();
    const k = sec.offsetWidth ? box.width / sec.offsetWidth : 1;
    const r = (el) => el.getBoundingClientRect();
    const p = [r(a).left - box.left, r(a).bottom - box.top, r(b).right - box.left, r(b).bottom - box.top,
      r(cards[0]).left - box.left, r(cards[0]).top - box.top, r(cards[cards.length - 1]).right - box.left, r(cards[cards.length - 1]).top - box.top].map((v) => v / k);
    const W = box.width / k, H = box.height / k;
    const svg = `<svg class="zoom-lines" aria-hidden="true" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${zoomHand(p[0], p[1] + 4, p[4], p[5] - 4, 1)}"/><path d="${zoomHand(p[2], p[3] + 4, p[6], p[7] - 4, -1)}"/></svg>`;
    sec.insertAdjacentHTML("afterbegin", svg);
  });
}
let zoomQueued = false;
function queueZoom() {
  if (zoomQueued) return;
  zoomQueued = true;
  requestAnimationFrame(() => { zoomQueued = false; drawZoom(); });
}
addEventListener("resize", queueZoom);
new MutationObserver((list) => { if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.classList?.contains("zoom-lines")))) queueZoom(); }).observe(document.documentElement, { childList: true, subtree: true });

// ===== 슬라이드 보기 =====
// 웹 콘텐츠의 각 목차 칸(section)을 그대로 복제해 한 장씩 보여 준다. 콘텐츠를 고치면 슬라이드도 같이 바뀐다.
// 페이지 데이터에 "slides": true가 있으면 콘텐츠 영역 오른쪽 위에 버튼이 생긴다.
const deckIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v12H3zM8 21h8M12 17v4"/><path d="M10 9l4 2-4 2z"/></svg>`;
const DECK_W = 1280, DECK_H = 720, DECK_TYPE = 1.3;
let deck = null;
// ===== 팔레트 전용 슬라이드 =====
// 「에이전트 경영 팔레트」(p.deck === "palette")는 섹션을 복제하지 않고 1280×720 판에 맞춘 장을 따로 만든다.
// 문구는 웹과 같은 데이터(AX_PAGES.l00, AX_FRAMEWORK, axWhen)에서 가져온다. 모양은 design.css의 pd- 규칙에 둔다.
const pdBlob = (tone, text) => `<svg class="pd-blob ${tone}" viewBox="0 0 100 100" aria-hidden="true"><path class="pd-shade" d="${axBlob(52, 55, 43, 41, text.length + 3)}"/><path class="pd-fill" d="${axBlob(50, 49, 43, 41, text.length + 3)}"/><path class="pd-shine" d="M15 34 Q18 16 35 14"/><text x="50" y="62" text-anchor="middle">${text}</text></svg>`;
const pdWood = "M40 70 C44 22 96 10 190 12 C480 4 820 14 1080 8 C1150 8 1176 40 1178 110 C1184 240 1174 330 1180 430 C1180 492 1144 514 1070 514 C930 518 800 512 700 512 C670 512 660 496 630 496 C600 496 590 512 560 512 C400 520 260 512 130 516 C50 516 14 484 12 420 C6 330 4 260 14 200 C18 150 36 120 40 70 Z";
function deckPalette(p) {
  const F = window.AX_FRAMEWORK, [why, wheel, intent, agenda, course, rest] = p.sections;
  const slide = (cls, html) => {
    const sec = document.createElement("section");
    sec.className = "pd " + cls;
    sec.innerHTML = html;
    return sec;
  };
  const page = (cls, h, mini, body) => slide(cls, `<div class="pd-head"><span class="pd-no"></span><h2>${pageText(h)}</h2>${mini ? axMini(mini) : ""}</div><div class="pd-body">${body}</div><div class="pd-foot"><span>AX Roasting · axroasting.com</span><span>${pageText(p.title)}</span></div>`);
  const tones = F.roles.map(([name]) => axTone(name));
  const board = document.createElement("div");
  board.innerHTML = axWheel();
  const cover = slide("pd-cover", `<div class="pd-cover-t"><small>오리엔테이션　/　${pageText(p.tag)}</small><h2>${pageText(p.title)}</h2><p class="en">${pageText(p.en)}</p><p>${pageText(p.subtitle)}</p></div>
    <ul>${F.roles.map(([name], i) => `<li>${pdBlob(tones[i], axRoman[name])}<b>${pageText(name)}</b></li>`).join("")}</ul>`);
  const voices = page("pd-voices", why.h, "", axVoices(why.axwhy));
  const cxo = page("pd-cxo", why.axwhy.cxoTitle, "", axCxo(why.axwhy));
  const bridge = page("pd-bridge", "경영진의 고민을 4대 의제로 정리했습니다", "", axBridge(why.axwhy));
  const map = page("pd-map", wheel.h, "", `<figure class="axm">${board.querySelector(".axm-wide").outerHTML}<figcaption>${board.querySelector(".axm-key").outerHTML}</figcaption></figure>`);
  const core = page("pd-core", intent.h, intent.axmini, `<div class="pd-ask"><small>${pageText(intent.cards2.label)}</small><p>우리 조직은 AI로 <b>누구의</b> <b>어떤 문제를</b> 풀고, <b>무엇을 얼마나</b> 개선할까?</p></div>
    <div class="pd-cols">${intent.cards2.items.map(([tag, h, t]) => `<article><small>${pageText(tag)}</small><h3>${pageText(h)}</h3><p>${pageText(t)}</p></article>`).join("")}</div>
    <div class="pd-case"><small>${pageText(intent.box.label)}</small><div class="pd-cols">${intent.box.parts.map((t) => `<p>${pageText(t)}</p>`).join("")}</div></div>`);
  const role = ([no, name, t, areas, en], i) => `<article class="${tones[i]}">${pdBlob(tones[i], axRoman[name])}<div><div class="pd-top"><h3>${pageText(name)}</h3>${en ? `<em>${pageText(en)}</em>` : ""}<small>${pageText(no)}</small></div><p>${pageText(t)}</p><ul>${areas.split(", ").map((a) => `<li>${pageText(a)}</li>`).join("")}</ul></div></article>`;
  const four = agenda.cards2.items.map(role);
  const roles = page("pd-roles", agenda.h, agenda.axmini, [["에이전트 도입으로 달라지는", "사업과 업무"], ["그 변화를 뒷받침하는", "조직과 전환"]].map(([a, b], i) => `<div class="pd-row"><p>${a}<b>${b}</b></p>${four[i * 2]}${four[i * 2 + 1]}</div>`).join(""));
  const work = page("pd-work", course.h, course.axmini, `<p class="pd-lead">${pageText(course.p)}</p><figure class="axm"><svg viewBox="0 0 1192 530" role="group" aria-label="${pageText(course.h)}">${axWood(pdWood)}<g transform="translate(72 98) rotate(28) scale(.5)"><ellipse class="axm-hole-in" rx="50" ry="78"/><ellipse class="axm-hole" cx="4" cy="5" rx="43" ry="70"/></g>${axGroup(1, 132, 1016, 82, 37)}</svg></figure>`);
  let n = 0;
  const cols = F.roles.map(([name, , pairs], r) => {
    const body = pairs.map(([area, ...qs]) => `<h4>${pageText(area)}</h4>${qs.map((q) => `<p><b>${axNum(n++)}</b><span>${pageText(q)}</span></p>`).join("")}`).join("");
    return axWhen[name] ? `<article class="${tones[r]}"><div class="pd-top"><h3><i>${axRoman[name]}</i>${pageText(name)}</h3><p>${pageText(axWhen[name])}</p></div><div class="pd-qs">${body}</div></article>` : "";
  }).join("");
  const more = page("pd-rest", rest.h, rest.axmini, `<div class="pd-cols">${cols}</div>`);
  const check = page("pd-check", "실행 점검표", "", `<div class="pd-cols">${p.checklist.map((t, k) => `<article>${pdBlob("r1", String(k + 1))}<label><input type="checkbox" data-doc-check="${p.id}-${k}" ${docChecks[p.id + "-" + k] ? "checked" : ""}><span>${pageText(t)}</span></label><ul>${p.checkLines[k].map((x) => `<li>${pageText(x)}</li>`).join("")}</ul></article>`).join("")}</div>`);
  return [cover, voices, cxo, bridge, map, core, roles, work, more, check];
}
// 「혼동하기 쉬운 세 가지 상황」의 표를 슬라이드에서는 캔버스 띠 세 줄로 그린다(섹션 데이터의 deckMix).
function deckMix(t) {
  return `<figure class="axl axq"><div class="axq-head" aria-hidden="true">${t.head.map((h) => `<b>${pageText(h)}</b>`).join("")}</div>${t.rows.map(([a, b, c]) => `<section class="axq-band axl-${c.loop}"><h3>${pageText(a)}</h3><p class="axq-why">${pageText(b)}</p><div class="axq-do"><i>${axKey[c.loop]}</i><p><b>${pageText(c.tag)}</b>${pageText(c.t)}</p></div></section>`).join("")}</figure>`;
}
function deckSlides() {
  const p = window.AX_PAGES[(document.body.dataset.route || "").replace("p/", "")];
  if (p?.deck === "palette") return deckPalette(p);
  const body = document.querySelector(".doc-body");
  // deckCheck: false면 실행 점검표는 웹에만 두고 슬라이드에서 뺀다
  if (body && !body.closest(".prep-layout")) return [...body.querySelectorAll(":scope > section")].filter((s) => p?.deckCheck !== false || s.id !== "doc-check").map((s) => {
    const mix = p?.sections?.[s.id.replace("doc-sec-", "")];
    if (mix?.deckMix) {
      const c = s.cloneNode(true);
      c.querySelector(".doc-table").outerHTML = deckMix(mix.table);
      return c;
    }
    const map = s.querySelector(".wm-fig");
    if (!map && !s.querySelector(".db-card.open")) return s;
    const c = s.cloneNode(true); // 슬라이드에서는 논쟁 카드를 답하기 전 상태로 되돌린다
    if (map) {
      // 슬라이드에서는 업무를 누를 수 없으므로 안내 문장을 바꾸고 고른 표시를 지운다
      [...c.querySelectorAll("p")].find((p) => !p.closest(".wm-fig")).textContent = "이 지도에서는 사무직 업무 36개를 부서별로 나눴습니다. 관심 있는 부서의 줄부터 읽습니다. 후보는 웹페이지에서 적습니다.";
      c.querySelectorAll("[data-wm]").forEach((b) => (b.classList.remove("added"), b.setAttribute("aria-pressed", false)));
    }
    c.querySelectorAll(".db-card").forEach((x) => x.classList.remove("open"));
    return c;
  });
  return deckPrepSlides();
}
// 실습 준비 페이지(.prep-layout)는 접히는 질문 목록이라 따로 옮긴다. 질문 하나와 복습 상자를 한 장씩
// 강의 페이지와 같은 모양(제목, 한 줄 설명, 핵심 블록, 보조 블록)의 장으로 옮긴다.
function deckPrepSlides() {
  const layout = document.querySelector(".prep-layout");
  if (!layout) return [];
  const make = (title, lead, blocks) => {
    const sec = document.createElement("section");
    sec.className = "doc-sec";
    sec.innerHTML = `<h2>${title}</h2>${lead ? `<p>${lead}</p>` : ""}`;
    blocks.filter(Boolean).forEach((b) => sec.append(b.cloneNode(true)));
    return sec;
  };
  const out = [...layout.querySelectorAll("details.answer")].flatMap((d) => {
    const own = (q) => d.querySelector(`:scope > ${q}`);
    const more = own(".answer-more");
    // 카드가 네 장이면 상자까지 한 장에 들어가지 않는다. 상자를 다음 장으로 넘긴다.
    const four = own(".guide-columns.four"), note = own(".guide-note");
    if (four) return [
      make(own("summary").querySelector("strong").innerHTML, own(".answer-lead").innerHTML, [four]),
      make(note.querySelector("h3").innerHTML, note.querySelector("p").innerHTML, [own(".references")]),
      more && make(more.querySelector("summary").innerHTML, more.querySelector(".more-lead").innerHTML,
        [more.querySelector(".security-guide"), more.querySelector(".guide-note"), more.querySelector(".references")]),
    ].filter(Boolean);
    return [
      make(own("summary").querySelector("strong").innerHTML, own(".answer-lead").innerHTML,
        [own(".guide-columns"), own(".guide-note"), own(".references")]),
      more && make(more.querySelector("summary").innerHTML, more.querySelector(".more-lead").innerHTML,
        [more.querySelector(".security-guide"), more.querySelector(".guide-note"), more.querySelector(".references")]),
    ].filter(Boolean);
  });
  const review = layout.querySelector(".guide-review");
  if (review) out.push(make(review.querySelector("h2").innerHTML, "선행 과정 복습", [review.querySelector(".guide-columns")]));
  return out;
}
function deckOpen(start = 0) {
  const slides = deckSlides();
  if (!slides.length) return;
  const title = document.querySelector(":is(.doc-title, .board-title) h1")?.textContent || document.title;
  const tag = document.querySelector(":is(.doc-title, .board-title) small")?.textContent.replace(/\s+/g, " ").trim() || "";
  const el = document.createElement("div");
  el.className = "deck";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", title + " 슬라이드");
  el.innerHTML = `<div class="deck-stage"><div class="deck-frame"><div class="deck-page"></div><footer class="deck-foot"><span>AX Roasting · axroasting.com</span><i class="deck-count"></i></footer></div></div>
    <nav class="deck-ctrl" aria-label="슬라이드 이동"><button type="button" data-deck="prev" aria-label="이전 슬라이드">←</button><span class="deck-num"></span><button type="button" data-deck="next" aria-label="다음 슬라이드">→</button><button type="button" data-deck="full">전체 화면</button><button type="button" data-deck="close" aria-label="슬라이드 닫기">닫기 ✕</button></nav>`;
  document.body.append(el);
  document.body.classList.add("deck-on");
  deck = { el, slides, i: 0, back: document.activeElement };
  const st = el.querySelector(".deck-stage");
  el.querySelector(".deck-frame").style.transform = `scale(${Math.min(st.clientWidth / DECK_W, st.clientHeight / DECK_H)})`;
  deck.k = DECK_TYPE; // 덱 공통 글자 배율. 이 배율로 넘치는 장만 그 장에서 줄인다.
  deck.slides = deckPaginate(slides);
  deckGo(start);
  el.querySelector("[data-deck=next]").focus();
}
function deckClose() {
  if (!deck) return;
  if (document.fullscreenElement) document.exitFullscreen?.();
  deck.el.remove();
  document.body.classList.remove("deck-on");
  deck.back?.focus?.();
  deck = null;
}
// 한 장의 내용을 만든다. spec.range가 있으면 핵심 블록의 항목 가운데 그 범위만 남기고(이어지는 장),
// spec.only면 핵심 블록 뒤의 보조 요소를 처음부터 숨긴다.
// 핵심 블록은 문단이 아닌 블록 가운데 웹 페이지에서 가장 큰 것이다. 앞에 놓인 단계 칩 같은
// 작은 줄이 핵심으로 잡혀 카드 묶음이 숨는 일을 막는다. sizeRef는 크기를 잴 원본 섹션이다.
function deckMain(sec, sizeRef = sec) {
  const pick = (s) => [...s.children].filter((c) => !c.matches("h2, .sec-art, .zoom-lines"));
  const blocks = pick(sec), ref = pick(sizeRef);
  let m = -1;
  blocks.forEach((c, i) => { if (!c.matches("p") && (m < 0 || (ref[i]?.offsetHeight || 0) > (ref[m]?.offsetHeight || 0))) m = i; });
  return m < 0 ? { main: null, after: [] } : { main: blocks[m], after: blocks.slice(m + 1) };
}
function deckItems(block) {
  if (!block || block.matches(".axl, .score-fig")) return null; // 6단계 도식과 채점표는 한 장에 통째로 싣는다
  const t = block.querySelector("table");
  if (t) return { kind: "rows", list: [...t.querySelectorAll("tbody tr")] };
  const pre = block.matches(".doc-prompt") && block.querySelector("pre");
  if (pre) return { kind: "lines", pre, list: pre.textContent.replace(/\n+$/, "").split("\n") };
  const ol = block.matches("ol, ul") ? block : block.querySelector(":scope > ol, :scope > ul");
  if (ol) return { kind: "els", list: [...ol.children] };
  if (block.matches(".security-guide")) return { kind: "els", list: [...block.querySelectorAll(":scope > section")] };
  if (block.matches(".guide-columns")) return { kind: "els", list: [...block.children] };
  if (block.matches(".dg-pairs")) return { kind: "els", list: [...block.querySelectorAll(":scope > .dg-pair")] };
  // 카드 묶음은 article만 센다. 바깥 div까지 항목으로 세면 이어지는 장에서 카드가 통째로 빠진다.
  if (block.matches(".dg-cards")) return { kind: "els", list: [...block.querySelectorAll("article")] };
  if (block.matches(".doc-mistakes")) return { kind: "els", list: [...block.querySelectorAll(":scope > div, :scope > article, :scope > * > article")] };
  return null;
}
const deckBlocks = (sec) => [...sec.children].filter((c) => !c.matches("h2, .sec-art, .zoom-lines"));
function deckCont(sec) {
  // h2는 grid라서 제목과 꼬리말을 한 span에 묶어야 같은 줄에 놓인다.
  const h = sec.querySelector("h2");
  if (h) h.innerHTML = `<span>${h.innerHTML} <span class="deck-cont">(계속)</span></span>`;
}
// 지시문 끝 한두 줄만 다음 장으로 넘어가면 앞 장에서 세 줄을 함께 넘긴다.
function deckTail(list, kind) {
  const [p, q] = list.slice(-2);
  if (kind === "lines" && q && q.range[1] - q.range[0] < 3 && p.range[1] - p.range[0] > 5) {
    const cut = q.range[0] - 3;
    p.range = [p.range[0], cut];
    q.range = [cut, q.range[1]];
  }
  return list;
}
// 핵심 블록 앞에 표나 목록이 있으면 장마다 되풀이하지 않고, 블록을 차례로 나눠 싣는다.
// 문단은 바로 뒤 블록에 붙인다. 한 블록이 한 장을 넘으면 그 블록의 항목을 나눈다.
function deckSplit(src, fits) {
  const blocks = deckBlocks(src), m = blocks.indexOf(deckMain(src).main);
  const chunks = [];
  let start = 0;
  for (let i = 0; i <= m; i++) if (!blocks[i].matches("p")) { chunks.push([start, i + 1]); start = i + 1; }
  const out = [];
  let a = 0;
  while (a < chunks.length) {
    const show = chunks[a];
    if (!fits({ src, show })) {
      const it = deckItems(blocks[show[1] - 1]);
      if (!it || it.list.length < 2) out.push({ src, show });
      else {
        const parts = [];
        for (let i = 0; i < it.list.length; ) {
          let j = i + 1;
          while (j < it.list.length && fits({ src, show, range: [i, j + 1] })) j++;
          parts.push({ src, show, range: [i, j] });
          i = j;
        }
        out.push(...deckTail(parts, it.kind));
      }
      a++;
      continue;
    }
    let b = a + 1;
    while (b < chunks.length && fits({ src, show: [show[0], chunks[b][1]] })) b++;
    out.push({ src, show: [show[0], chunks[b - 1][1]] });
    a = b;
  }
  return out;
}
function deckRender(spec, n, idx) {
  const clone = spec.src.cloneNode(true);
  clone.querySelectorAll(".zoom-lines").forEach((z) => z.remove());
  clone.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  clone.removeAttribute("id");
  clone.removeAttribute("tabindex");
  // 선 그림은 슬라이드마다 다시 그린다.
  clone.querySelectorAll(".ink-done, .ink-drawing").forEach((x) => x.classList.remove("ink-done", "ink-drawing"));
  clone.querySelectorAll("path, circle").forEach((x) => { x.style.strokeDasharray = ""; x.style.strokeDashoffset = ""; x.style.transition = ""; });
  if (spec.only || spec.range || spec.show) {
    let { main, after } = deckMain(clone, spec.src);
    if (spec.show) {
      const blocks = deckBlocks(clone), [from, to] = spec.show;
      main = blocks[to - 1];
      after = blocks.filter((c, i) => i < from || i >= to);
      if (from > 0 && !spec.range?.[0]) deckCont(clone);
    }
    after.forEach((c) => (c.style.display = "none"));
    const it = spec.range && deckItems(main);
    if (it) {
      const [a, b] = spec.range;
      if (it.kind === "lines") it.pre.textContent = it.list.slice(a, b).join("\n");
      else it.list.forEach((el, k) => { if (k < a || k >= b) el.remove(); });
      if (a > 0) {
        [...clone.children].forEach((c) => { if (c.matches("p") && c !== main) c.style.display = "none"; });
        main.querySelector("figcaption")?.remove();
        deckCont(clone);
      }
    }
  }
  const page = deck.el.querySelector(".deck-page");
  page.innerHTML = "";
  const own = clone.matches(".pd"); // 판에 맞춰 만든 장은 배율을 쓰지 않는다
  deck.el.classList.toggle("pd-on", own);
  if (own) {
    const no = clone.querySelector(".pd-no");
    if (no) no.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    page.append(clone);
    return clone;
  }
  const wrap = document.createElement("div");
  wrap.className = "doc-body deck-body";
  wrap.style.cssText = `--slides: '${String(n).padStart(2, "0")}'; counter-reset: slide ${idx};`;
  wrap.append(clone);
  page.append(wrap);
  return wrap;
}
function deckRoom() {
  const page = deck.el.querySelector(".deck-page");
  const cs = getComputedStyle(page);
  return {
    room: page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 8,
    width: page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
  };
}
// 덱을 열 때 장 목록을 만든다. 보조 요소를 숨겨도 공통 배율로 넘치는 장은 핵심 블록의 항목(표의 행, 목록,
// 지시문의 줄)을 나눠 다음 장에 "(계속)"으로 이어 싣는다. 글자 크기는 모든 장이 같다.
function deckPaginate(sections) {
  const { room, width } = deckRoom();
  const fits = (spec) => slideFit(deckRender(spec, 1, 0), room, width, DECK_TYPE) >= DECK_TYPE - 0.001;
  const out = [];
  sections.forEach((src) => {
    if (src.matches(".pd") || src.querySelector(".ax-map") || fits({ src })) return out.push({ src });
    if (fits({ src, only: true })) return out.push({ src, hide: true });
    const it = deckItems(deckMain(src).main);
    if (!it || it.list.length < 2) return out.push({ src, hide: true });
    const same = [];
    let a = 0;
    while (a < it.list.length) {
      let b = a + 1;
      while (b < it.list.length && fits({ src, only: true, range: [a, b + 1] })) b++;
      same.push({ src, only: true, range: [a, b] });
      a = b;
    }
    deckTail(same, it.kind);
    // 앞 블록을 되풀이하는 쪽이 장수가 더 많거나, 한 항목도 다 들어가지 않으면 블록별로 나눈다.
    const split = deckSplit(src, fits);
    out.push(...(split.length < same.length || !same.every(fits) ? split : same));
  });
  return out;
}
function deckGo(i) {
  if (!deck) return;
  const n = deck.slides.length;
  deck.i = Math.max(0, Math.min(n - 1, i));
  deckRender(deck.slides[deck.i], n, deck.i);
  const label = String(deck.i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
  deck.el.querySelector(".deck-num").textContent = label;
  deck.el.querySelector(".deck-count").textContent = label;
  deck.el.querySelector("[data-deck=prev]").disabled = deck.i === 0;
  deck.el.querySelector("[data-deck=next]").disabled = deck.i === n - 1;
  deckFit();
}
// 바닥을 걷는 펜 선 인물. 서류 가방을 든 리더가 판을 가로질러 천천히 걷는다.
function deckWalker(spare) {
  const h = Math.min(150, spare - 30);
  return `<div class="deck-walk" aria-hidden="true" style="--wh:${h}px"><svg class="walker" viewBox="0 0 80 130"><g class="ink">
    <circle class="pp" cx="40" cy="18" r="10"/>
    <path class="pp" d="M31 33 Q40 29 49 33 L51 74 Q40 77 29 74 Z"/>
    <g class="arm a1"><path d="M33 36 Q30 52 34 66"/></g>
    <g class="arm a2"><path d="M47 36 Q52 52 50 64"/><path class="pp" d="M44 64 h14 v11 h-14 z"/><path d="M48 64 q3 -4 6 0"/></g>
    <g class="leg l1"><path d="M36 74 Q35 96 34 120"/><path d="M34 120 h8"/></g>
    <g class="leg l2"><path d="M44 74 Q45 96 46 120"/><path d="M46 120 h8"/></g>
  </g></svg><span class="walk-ground"></span></div>`;
}
// 한 장이 판 높이(room)에 들어가는 가장 큰 배율을 구한다. 판 폭을 배율로 나눠 줄바꿈까지 반영한다.
function slideFit(wrap, room, width, cap) {
  let k = cap;
  for (let t = 0; t < 6; t++) {
    wrap.style.width = width / k + "px";
    const h = wrap.scrollHeight;
    if (h * k <= room + 1) return k;
    k = Math.max(0.45, k * Math.sqrt(room / (h * k)) * 0.99);
  }
  return k;
}
// 덱을 열 때 모든 장의 배율을 측정해 가장 작은 값을 덱 공통 배율로 쓴다(0.9~1.35).
function deckScale() {
  const page = deck.el.querySelector(".deck-page");
  const cs = getComputedStyle(page);
  const room = page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 8;
  const width = page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  let k = 1.35;
  deck.slides.forEach((src) => {
    if (src.querySelector(".ax-map")) return; // 16개 질문 도표는 도표 크기로 따로 맞춘다.
    page.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "doc-body deck-body";
    wrap.append(src.cloneNode(true));
    page.append(wrap);
    k = Math.min(k, slideFit(wrap, room, width, 1.35));
  });
  return Math.max(0.9, k);
}
// 슬라이드 판(1280×720)을 화면에 맞추고, 내용이 길면 판 안에서 한 번 더 줄인다.
function deckFit() {
  if (!deck) return;
  const stage = deck.el.querySelector(".deck-stage");
  const frame = deck.el.querySelector(".deck-frame");
  const page = deck.el.querySelector(".deck-page");
  const wrap = page.firstElementChild;
  const s = Math.min(stage.clientWidth / DECK_W, stage.clientHeight / DECK_H);
  frame.style.transform = `scale(${s})`;
  if (wrap.matches(".pd")) return;
  const cs = getComputedStyle(page);
  const room = page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 8;
  const width = page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  // 글자 크기는 덱 전체가 같은 배율(deck.k)을 쓴다. 그 배율로도 넘치는 장만 그 장에서 줄인다.
  // 공통 배율로 넘치면 보조 요소(첫 도식이나 카드 묶음 뒤에 오는 것)를 뒤에서부터 숨긴다.
  // 제목, 도입 문장, 첫 핵심 블록은 남긴다. 웹 페이지는 바뀌지 않는다.
  const sec = wrap.firstElementChild;
  const blocks = [...sec.children].filter((c) => !c.matches("h2, .sec-art, .zoom-lines") && getComputedStyle(c).display !== "none");
  let main = -1;
  blocks.forEach((c, i) => { if (!c.matches("p") && (main < 0 || c.offsetHeight > blocks[main].offsetHeight)) main = i; });
  const extra = main < 0 ? [] : blocks.slice(main + 1).reverse();
  if (deck.slides[deck.i].hide) for (const c of extra) {
    if (slideFit(wrap, room, width, deck.k) >= deck.k - 0.001) break;
    c.style.display = "none";
  }
  const k = Math.min(deck.k || 1, slideFit(wrap, room, width, deck.k || 1));
  wrap.style.width = width / k + "px";
  wrap.style.transform = `scale(${k})`;
  // 아래가 많이 비면 펜 선 인물이 바닥을 따라 걸어간다.
  page.querySelector(".deck-walk")?.remove();
  const spare = room - wrap.scrollHeight * k;
  if (spare > 150) page.insertAdjacentHTML("beforeend", deckWalker(spare));
  requestAnimationFrame(queueZoom);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-deck-open]")) return deckOpen(0);
  const copy = e.target.closest("[data-prompt-copy]");
  if (copy) {
    const text = copy.closest(".doc-prompt").querySelector("pre").innerText;
    const done = () => { copy.textContent = "복사됨 ✓"; copy.classList.add("done"); setTimeout(() => { copy.textContent = "복사"; copy.classList.remove("done"); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
    else { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); done(); }
    return;
  }
  // prompt.file이 있으면 지시문을 스킬 형식(name, description을 얹은 md)으로 내려받는다
  const file = e.target.closest("[data-prompt-file]");
  if (file) {
    const { promptFile, name, desc } = file.dataset;
    return download(promptFile, `---\nname: ${name}\ndescription: ${desc}\n---\n\n${file.closest(".doc-prompt").querySelector("pre").textContent}\n`);
  }
  const b = e.target.closest("[data-deck]");
  if (!b || !deck) return;
  const a = b.dataset.deck;
  if (a === "prev") deckGo(deck.i - 1);
  if (a === "next") deckGo(deck.i + 1);
  if (a === "close") deckClose();
  if (a === "full") document.fullscreenElement ? document.exitFullscreen() : deck.el.requestFullscreen?.();
});
document.addEventListener("keydown", (e) => {
  if (!deck) return;
  if (e.target.closest?.("input, textarea, select")) return;
  const k = e.key;
  if (k === "Escape" && !document.fullscreenElement) { e.preventDefault(); deckClose(); }
  else if (["ArrowRight", "PageDown", " "].includes(k)) { e.preventDefault(); deckGo(deck.i + 1); }
  else if (["ArrowLeft", "PageUp"].includes(k)) { e.preventDefault(); deckGo(deck.i - 1); }
  else if (k === "Home") deckGo(0);
  else if (k === "End") deckGo(deck.slides.length - 1);
  else if (k === "f" || k === "F") document.fullscreenElement ? document.exitFullscreen() : deck.el.requestFullscreen?.();
});
addEventListener("resize", () => deck && deckFit());
document.addEventListener("fullscreenchange", () => deck && setTimeout(deckFit, 60));
// 마우스나 터치로 누른 뒤에는 초점 테두리를 그리지 않는다. Tab 키로 움직일 때만 현재 위치를 보인다.
// 처음 열었을 때와 앱을 바꾸는 Cmd+Tab에도 테두리가 나오지 않게 켠 채로 시작한다.
document.documentElement.classList.add("mouse-nav");
document.addEventListener("pointerdown", () => document.documentElement.classList.add("mouse-nav"), true);
document.addEventListener("keydown", (e) => { if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && !e.altKey) document.documentElement.classList.remove("mouse-nav"); }, true);
