/* 워크숍 소개 창. 첫 화면(index.html)에서만 쓴다.
 * airoasting.com의 소개 모달(20261002_클로드 가이드/docs/assets/js/about-modal.js)에서 조판과 동작을 가져와
 * 왼쪽 면은 청사진 파랑, 강조는 금색으로, 내용은 AX Roasting에 맞게 바꿨다(2026-12-26 사용자 요청).
 * 여는 법: data-about-open이 있는 요소를 누르거나 주소에 ?about=1을 붙인다. 사이트를 고쳐 공개할 때마다 「업데이트 내역」 맨 위에 한 건을 더하고 site.js 첫 화면의 「연혁」 날짜도 바꾼다. */
(function () {
  var CSS = `        /* ── 워크숍 소개 창. 첫 화면의 청사진을 이어받은 면 ── */
        .about-overlay {
            /* 첫 화면에서 가져온 색. 먹색 바탕, 크림색 글자, 금색 이름표 */
            --ab-ink: #1e1613;
            --ab-ink-2: #241a15;
            --ab-ink-3: #2e211b;
            --ab-cream: #f1e7df;
            --ab-cream-2: #cebbaa;
            --ab-dim: #b9aa9e;
            --ab-faint: #a8988c;
            --ab-tan: #e4ca94;
            --ab-tan-hi: #f6d273;
            --ab-line: rgba(255,255,255,0.16);
            --ab-surface: rgba(255,255,255,0.055);
            --ab-surface-line: rgba(255,255,255,0.2);
            display: none;
            position: fixed; inset: 0; z-index: 250;
            background: rgba(28,62,90,0.74);
            backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
            opacity: 0; transition: opacity 0.25s;
            align-items: center; justify-content: center;
            padding: 24px 20px;
            overflow-y: auto;
        }
        body.about-open .about-overlay { display: flex; opacity: 1; }
        body.about-open { overflow: hidden; }
        /* 먹색 지면과 주황 책등에서는 본문의 강조 주황(#1e1613) 테가 바탕에 묻는다.
           표지 앞면(.jacket-front)과 같은 규칙으로 흰 테를 쓴다 */
        .about-overlay :where(a, button, summary, [tabindex]):focus-visible {
            outline: 3px solid #fff;
            outline-offset: 3px;
            border-radius: 4px;
        }
        /* 날개는 책등을 축으로 펴진다. 이 모달에서 움직임은 이 한 번뿐이다 */
        .about-modal {
            position: relative;
            width: 100%; max-width: 1040px;
            max-height: min(780px, calc(100dvh - 48px));
            display: flex;
            background: var(--ab-ink);
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 30px 70px rgba(2,10,18,0.6), 0 0 0 1px rgba(226,240,250,0.42);
            transform-origin: left center;
            transform: perspective(1400px) rotateY(-6deg) translateY(10px);
            opacity: 0;
            transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
        }
        body.about-open .about-modal {
            transform: perspective(1400px) rotateY(0deg) translateY(0);
            opacity: 1;
        }

        /* ── 왼쪽 면. 청사진 파랑 판 ── */
        .ab-rail {
            flex: 0 0 156px;
            position: relative; z-index: 2;
            display: flex; flex-direction: column;
            padding: 22px 16px 18px;
            background: linear-gradient(165deg, #2d638d 0%, #225075 42%, #15364f 100%);
            box-shadow: inset -1px 0 0 rgba(255,255,255,0.16), 8px 0 26px rgba(3,14,24,0.45);
        }
        /* 첫 화면의 청사진 모눈을 왼쪽 면에도 이어 붙인다 */
        .ab-rail::after {
            content: ''; position: absolute; inset: 0; pointer-events: none;
            background: linear-gradient(rgba(214,232,244,0.07) 1px, transparent 1px) 0 0 / 100% 22px, linear-gradient(90deg, rgba(214,232,244,0.07) 1px, transparent 1px) 0 0 / 22px 100%;
        }
        .ab-rail > * { position: relative; z-index: 1; }
        .ab-rail-note {
            margin: 0;
            font-size: 14px; font-weight: 800; letter-spacing: 0.02em; line-height: 1.45;
            color: #fff;
        }
        .ab-nav {
            margin: 20px 0 0; padding: 14px 0 0;
            display: flex; flex-direction: column; gap: 1px;
            border-top: 1px solid rgba(255,255,255,0.22);
        }
        .ab-nav button {
            position: relative; display: block; width: 100%;
            border: 0; border-radius: 0; background: none; font-family: inherit; text-align: left; cursor: pointer;
            padding: 7px 0 7px 11px;
            font-size: 14px; font-weight: 700; letter-spacing: -0.01em;
            color: rgba(255,255,255,0.80); text-decoration: none;
            transition: color 0.18s ease, padding-left 0.2s ease;
        }
        .ab-nav button::before {
            content: ''; position: absolute; left: 0; top: 50%;
            width: 2px; height: 0; background: #fff;
            transform: translateY(-50%);
            transition: height 0.2s ease;
        }
        .ab-nav button:hover, .ab-nav button:focus-visible { color: #fff; padding-left: 15px; }
        .ab-nav button.is-on { color: #fff; }
        .ab-nav button.is-on::before { height: 15px; }
        /* 책등 각인. 실제 책등처럼 세로로 세운다 */
        .ab-spine { margin-top: auto; padding-top: 18px; display: flex; justify-content: center; }
        .ab-spine span {
            writing-mode: vertical-rl; text-orientation: mixed;
            font-size: 12px; font-weight: 800; letter-spacing: 0.26em;
            text-transform: uppercase; color: rgba(255,255,255,0.66);
        }

        /* ── 본문 면. 오른쪽 면과 같은 먹색. 왼쪽 34px은 접힌 면의 반사광 ── */
        .ab-sheet {
            /* min-height: 0이 없으면 flex 아이템 기본값(auto) 탓에 내용 높이만큼 늘어나
               .about-modal의 max-height를 넘고, 안쪽 .about-modal-body의 overflow-y도 죽는다 */
            flex: 1; min-width: 0; min-height: 0; position: relative;
            display: flex; flex-direction: column;
            background: linear-gradient(90deg, #2e211b 0px, #241a15 34px, #1e1613 96px);
        }
        .about-close {
            position: absolute; top: 15px; right: 16px; z-index: 5;
            width: 36px; height: 36px; border-radius: 50%;
            border: none; padding: 0; cursor: pointer;
            background: rgba(255,255,255,0.10);
            box-shadow: inset 0 0 0 1px rgba(255,255,255,0.24);
            color: rgba(255,255,255,0.88);
            display: flex; align-items: center; justify-content: center;
            transition: background 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
        }
        .about-close:hover {
            background: rgba(255,255,255,0.22);
            box-shadow: inset 0 0 0 1px rgba(255,255,255,0.46);
            color: #fff;
        }
        /* FOCUS-STD가 모든 단추에 4px 테를 걸어 둔다. 둥근 단추는 둥근 테를 받아야 한다 */
        .about-close:focus-visible { border-radius: 50%; }
        .about-close svg { width: 20px; height: 20px; }
        .about-modal-body {
            position: relative; z-index: 1;
            flex: 1 1 auto;
            overflow-y: auto;
            overscroll-behavior: contain;
            -webkit-overflow-scrolling: touch;
            padding: 34px 40px 30px;
            scrollbar-width: thin;
            scrollbar-color: rgba(255,255,255,0.18) transparent;
        }
        .about-modal-body::-webkit-scrollbar { width: 9px; }
        .about-modal-body::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.16); border-radius: 99px;
            border: 3px solid transparent; background-clip: padding-box;
        }

        /* ── 속표지 ── */
        .ab-eyebrow {
            margin: 0 0 11px;
            font-size: 14px; font-weight: 800; letter-spacing: 0.02em;
            color: var(--ab-tan);
        }
        /* 양수 트래킹은 라틴 대문자에만 건다 */
        .ab-eyebrow.ab-latin { letter-spacing: 0.16em; text-transform: uppercase; }
        .ab-quote h2 {
            margin: 0;
            font-size: clamp(23px, 2.4vw, 30px); font-weight: 850; color: #fff;
            letter-spacing: -0.028em; line-height: 1.4;
        }
        /* 표지의 흰 규칙선을 그대로 가져온다 */
        .ab-rule {
            width: 64px; height: 2px; background: rgba(255,255,255,0.8);
            margin: 20px 0 22px;
        }
        .ab-intro p {
            margin: 0 0 12px;
            font-size: 17px; color: var(--ab-cream-2); line-height: 1.78;
        }
        .ab-intro p:last-child { margin-bottom: 0; }
        .ab-intro strong { color: var(--ab-cream); font-weight: 700; }

        /* ── 구획 ── */
        .ab-sec { margin-top: 34px; padding-top: 30px; border-top: 1px solid var(--ab-line); }
        .ab-sec-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 16px; }
        .ab-sec-title {
            margin: 0;
            font-size: 20px; font-weight: 800; color: var(--ab-cream); letter-spacing: -0.022em;
        }
        .ab-sec-note { font-size: 14px; color: var(--ab-faint); line-height: 1.5; }

        /* ── 두 사이트 비교 ── 이 사이트의 열만 금색 이름과 옅은 바탕으로 구분한다 */
        .ab-vs { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; word-break: keep-all; }
        .ab-vs :is(th, td) { padding: 12px 18px; border: 0; border-top: 1px solid var(--ab-line); background: none; text-align: left; vertical-align: top; font-size: 16px; font-weight: 400; line-height: 1.55; color: var(--ab-cream-2); }
        .ab-vs :is(th, td):first-child { width: 68px; padding-left: 0; padding-right: 0; }
        .ab-vs tbody th { font-size: 14px; font-weight: 800; line-height: 1.77; color: var(--ab-tan); }
        .ab-vs tr > :last-child { background: rgba(228,202,148,0.09); color: var(--ab-cream); }
        .ab-vs thead :is(th, td) { border-top: 0; padding-top: 14px; }
        .ab-vs thead tr > :last-child { border-radius: 14px 14px 0 0; }
        .ab-vs tbody tr:last-child > :last-child { border-radius: 0 0 14px 14px; }
        .ab-vs thead b { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.022em; color: var(--ab-cream); }
        .ab-vs thead tr > :last-child b { color: var(--ab-tan); }
        .ab-vs thead :is(a, th > span) { font-size: 14px; color: var(--ab-dim); }
        .ab-vs thead a { text-decoration: underline 1px rgba(255,255,255,0.36); text-underline-offset: 4px; }
        .ab-vs thead a:hover { color: #fff; }

        /* ── 목적 · 기준 두 판 ── */
        .ab-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .ab-card {
            background: var(--ab-surface);
            border: 1px solid var(--ab-surface-line);
            border-radius: 14px;
            padding: 18px 20px;
            transition: background 0.2s ease, border-color 0.2s ease;
        }
        .ab-card:hover { background: rgba(255,255,255,0.085); border-color: rgba(255,255,255,0.32); }
        .ab-card-tag {
            display: block; margin-bottom: 6px;
            font-size: 14px; font-weight: 800; letter-spacing: 0.02em; color: var(--ab-tan);
        }
        .ab-card-title {
            display: block; margin-bottom: 10px;
            font-size: 18px; font-weight: 800; color: var(--ab-cream); letter-spacing: -0.022em;
        }
        .ab-card p { margin: 0 0 10px; font-size: 16px; color: var(--ab-dim); line-height: 1.72; }
        .ab-card p:last-child { margin-bottom: 0; }
        .ab-card strong { color: var(--ab-cream); font-weight: 700; }
        /* 세 기준. 왼쪽 낱말이 그 기준이 무엇을 거르는지 말한다 */
        .ab-crit { list-style: none; margin: 12px 0 0; padding: 0; }
        .ab-crit li {
            display: grid; grid-template-columns: 44px 1fr; gap: 10px; align-items: baseline;
            padding: 9px 0; border-top: 1px solid var(--ab-line);
        }
        .ab-crit li:last-child { border-bottom: 1px solid var(--ab-line); }
        .ab-crit b { font-size: 14px; font-weight: 800; color: var(--ab-tan); letter-spacing: 0.02em; }
        .ab-crit span { font-size: 16px; color: var(--ab-cream-2); line-height: 1.6; }

        /* ── 책날개 · 만든이 ── */
        .ab-panel {
            background: var(--ab-surface);
            border: 1px solid var(--ab-surface-line);
            border-radius: 14px;
            padding: 20px 22px;
        }
        .ab-maker-head { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
        .ab-avatar {
            display: inline-flex; align-items: center; justify-content: center;
            width: 46px; height: 46px; border-radius: 50%; flex-shrink: 0;
            background: #0f2f47;
            box-shadow: 0 0 0 0.5px rgba(255,255,255,0.55);
        }
        .ab-avatar img { width: 46px; height: 46px; border-radius: 50%; display: block; }
        .ab-maker-id { flex: 1; min-width: 0; }
        .ab-maker-name {
            margin: 0 0 3px;
            font-size: 18px; font-weight: 800; color: var(--ab-cream); letter-spacing: -0.018em;
        }
        .ab-maker-name span { color: var(--ab-tan); font-weight: 600; }
        .ab-maker-role { margin: 0; font-size: 14px; color: var(--ab-dim); line-height: 1.5; }
        .ab-social { display: flex; gap: 6px; flex-shrink: 0; align-self: flex-start; }
        .ab-social a {
            display: inline-flex; align-items: center; justify-content: center;
            width: 28px; height: 28px; border-radius: 8px;
            background: rgba(255,255,255,0.10); color: #fff; text-decoration: none;
            transition: background 0.2s ease, transform 0.15s ease;
        }
        .ab-social a:hover { background: #0A66C2; transform: translateY(-2px); }
        .ab-social a.fb:hover { background: #1877F2; }
        .ab-social svg { width: 13px; height: 13px; fill: currentColor; }
        .ab-maker-bio { margin: 0; font-size: 16px; color: var(--ab-cream-2); line-height: 1.72; }
        .ab-cv { list-style: none; margin: 14px 0 0; padding: 0; }
        .ab-cv li {
            display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px;
            padding: 8px 0; border-top: 1px solid var(--ab-line);
            font-size: 16px; line-height: 1.5;
        }
        .ab-cv b { color: var(--ab-cream); font-weight: 700; }
        .ab-cv .ab-past { font-size: 14px; font-weight: 700; color: var(--ab-faint); }
        .ab-cv .ab-role { color: var(--ab-dim); }

        /* ── 쇄 이력 ── */
        .ab-log { margin: 0; }
        .ab-log-item {
            display: grid; grid-template-columns: 112px 1fr; gap: 16px;
            padding: 14px 0; border-top: 1px solid var(--ab-line);
        }
        .ab-log-meta { display: flex; flex-direction: column; gap: 5px; }
        .ab-ver {
            align-self: flex-start;
            font-size: 14px; font-weight: 800; color: var(--ab-tan);
            background: rgba(228,202,148,0.14); border-radius: 6px; padding: 2px 8px;
        }
        .ab-date { font-size: 14px; color: var(--ab-faint); }
        .ab-log-title { margin: 0 0 4px; font-size: 17px; font-weight: 700; color: var(--ab-cream); line-height: 1.45; }
        .ab-log-desc { margin: 0; font-size: 16px; color: var(--ab-dim); line-height: 1.65; word-break: keep-all; }
        .ab-note { margin: 14px 0 0; font-size: 14px; color: var(--ab-faint); line-height: 1.6; }

        /* ── 판권면 ── */
        .ab-colophon {
            background: var(--ab-surface);
            border: 1px solid var(--ab-surface-line);
            border-radius: 14px;
            padding: 18px 22px 16px;
            font-size: 16px; color: var(--ab-cream-2); line-height: 1.7;
            word-break: keep-all;
        }
        .ab-colophon p { margin: 0 0 6px; }
        .ab-colophon .ab-meta { font-size: 14px; color: var(--ab-dim); }
        .ab-colophon a {
            color: var(--ab-tan); text-decoration: none;
            border-bottom: 1px solid rgba(255,255,255,0.26);
            transition: border-color 0.2s;
        }
        .ab-colophon a:hover { border-bottom-color: var(--ab-tan); }
        .ab-colophon h4 {
            margin: 15px 0 6px; padding-top: 14px;
            border-top: 1px solid var(--ab-line);
            font-size: 14px; font-weight: 800; letter-spacing: 0.02em; color: var(--ab-tan);
        }
        .ab-colophon ul { list-style: none; margin: 0; padding: 0; }
        .ab-colophon li { position: relative; padding: 3px 0 3px 14px; }
        .ab-colophon li::before {
            content: ''; position: absolute; left: 0; top: 11px;
            width: 4px; height: 4px; background: var(--ab-tan); opacity: 0.8;
        }
        .ab-copy {
            display: inline-flex; align-items: center; justify-content: center;
            width: 19px; height: 19px; margin-left: 5px; padding: 0;
            background: transparent; border: 1px solid rgba(255,255,255,0.24);
            border-radius: 5px; color: var(--ab-dim); cursor: pointer;
            vertical-align: -4px;
            transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        }
        .ab-copy:hover { background: rgba(255,255,255,0.10); color: #fff; border-color: rgba(255,255,255,0.44); }
        .ab-copy svg { width: 11px; height: 11px; }
        .ab-copy.copied { background: #2b6ea3; color: #fff; border-color: #2b6ea3; }

        /* ── 발치 띠 ── */
        .about-cta-bar {
            flex-shrink: 0; position: relative; z-index: 2;
            display: flex; align-items: center; justify-content: space-between; gap: 12px;
            padding: 12px 22px 12px 28px;
            background: #171110;
            border-top: 1px solid var(--ab-line);
        }
        .ab-cta-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .ab-mini {
            display: inline-flex; align-items: center; justify-content: center;
            width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
            background: #0f2f47;
        }
        .ab-mini img { width: 22px; height: 22px; border-radius: 50%; display: block; }
        .ab-cta-name { font-size: 14px; font-weight: 700; color: var(--ab-cream-2); white-space: nowrap; }
        .ab-cta-name span { color: var(--ab-tan); }
        /* 먹색 위에서 주 동작은 채운 주황이 아니라 크림이다. 표지 띠지의 시작 단추와 같은 규격 */
        .about-cta-btn {
            display: inline-flex; align-items: center; gap: 5px;
            height: 40px; padding: 0 20px;
            border-radius: 100px;
            background: #e8d09c; color: #1e1613;
            font-size: 16px; font-weight: 700; text-decoration: none; white-space: nowrap;
            box-sizing: border-box;
            box-shadow: 0 6px 18px rgba(0,0,0,0.30);
            transition: background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }
        .about-cta-btn:hover {
            background: #f6e3b6; transform: translateY(-1px);
            box-shadow: 0 8px 22px rgba(0,0,0,0.36);
        }

        @media (prefers-reduced-motion: reduce) {
            .about-modal,
            body.about-open .about-modal { transform: none; transition: opacity 0.2s ease; }
            .ab-nav button, .ab-card, .ab-social a, .about-cta-btn, .about-close { transition: none; }
        }

        @media (max-width: 860px) {
            .about-overlay {
                padding: max(16px, env(safe-area-inset-top)) 14px max(16px, env(safe-area-inset-bottom));
                align-items: center;
            }
            .about-modal {
                flex-direction: column;
                border-radius: 16px; max-width: none;
                max-height: calc(100vh - 32px);
                max-height: calc(100dvh - 32px);
            }
            /* 책등은 모바일에서 머리띠가 된다. 섹션 이동은 그대로 남긴다 */
            .ab-rail {
                flex: 0 0 auto;
                flex-direction: row; align-items: center; gap: 10px;
                padding: 10px 52px 10px 10px;
                box-shadow: inset 0 -1px 0 rgba(255,255,255,0.16);
            }
            .ab-rail-note { display: none; }
            /* 닫기 단추를 본문이 아니라 맨 위 줄에 놓는다 */
            .ab-sheet { position: static; }
            .ab-spine { display: none; }
            .ab-nav {
                margin: 0; padding: 0; gap: 0;
                flex-direction: row; align-items: center;
                border-top: none;
                overflow-x: auto; scrollbar-width: none;
            }
            .ab-nav::-webkit-scrollbar { display: none; }
            .ab-nav button { width: auto; padding: 6px 9px; border-radius: 100px; font-size: 14px; white-space: nowrap; }
            .ab-nav button::before { display: none; }
            .ab-nav button:hover, .ab-nav button:focus-visible { padding-left: 9px; }
            .ab-nav button.is-on { background: rgba(255,255,255,0.20); }
            .about-close { top: 9px; right: 12px; width: 32px; height: 32px; }
            .about-modal-body { padding: 24px 18px 22px; }
            .ab-rule { margin: 16px 0 18px; }
            .ab-cards { grid-template-columns: 1fr; gap: 12px; }
            /* 좁은 화면에서는 이름표를 두 칸 위에 한 줄로 둔다 */
            .ab-vs, .ab-vs :is(thead, tbody) { display: block; }
            .ab-vs tr { display: grid; grid-template-columns: 1fr 1fr; }
            .ab-vs thead td { display: none; }
            .ab-vs tbody tr > th:first-child { grid-column: 1 / -1; width: auto; padding: 12px 0 6px; }
            .ab-vs tbody tr > td { border-top: 0; margin-bottom: 14px; padding: 9px 12px 10px; }
            .ab-vs tbody tr > td:nth-child(2) { width: auto; padding-left: 0; }
            .ab-vs thead th { padding: 10px 12px; }
            .ab-vs thead th:nth-child(2) { padding-left: 0; }
            .ab-vs tbody tr > :last-child, .ab-vs thead tr > :last-child { border-radius: 10px; }
            .ab-sec { margin-top: 28px; padding-top: 24px; }
            .ab-panel, .ab-colophon { padding: 16px 18px; }
            .ab-log-item { grid-template-columns: 1fr; gap: 7px; padding: 13px 0; }
            .ab-log-meta { flex-direction: row; align-items: center; gap: 8px; }
            .about-cta-bar { padding: 10px 14px; gap: 8px; }
            .ab-cta-left { gap: 7px; }
            .ab-cta-left .ab-mini { display: none; }
            .ab-cta-name { font-size: 14px; }
            .about-cta-btn { height: 38px; padding: 0 16px; font-size: 14px; }
            .about-cta-btn .cta-prefix { display: none; }
            .ab-lic-author { display: block; }
        }`;
  var HTML = `<div class="about-overlay" id="aboutOverlay" role="dialog" aria-modal="true" aria-labelledby="aboutTitle" aria-hidden="true">
<div class="about-modal">
<div class="ab-rail"><p class="ab-rail-note">워크숍 소개</p>
<div class="ab-nav" role="group" aria-label="소개 항목"><button type="button" data-about-nav="aboutTop" class="is-on">소개</button><button type="button" data-about-nav="aboutMaker">만든이</button><button type="button" data-about-nav="aboutChangelog">업데이트</button><button type="button" data-about-nav="aboutLicense">저작권</button></div>
<p class="ab-spine"><span>AX Roasting</span></p></div>
<div class="ab-sheet"><button class="about-close" id="aboutClose" aria-label="닫기" type="button">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
            </button>
<div class="about-modal-body" tabindex="-1">
<div id="aboutTop"><p class="ab-eyebrow">이 워크숍이 답하는 질문</p>
<div class="ab-quote"><h2 id="aboutTitle">"AI 에이전트에게 업무를 맡기려면 무엇부터 해야 하나요?"</h2></div>
<div class="ab-rule" aria-hidden="true"></div>
<div class="ab-intro"><p>직원을 새로 뽑을 때처럼 직무기술서부터 씁니다. AX Roasting은 <strong>비즈니스 리더가 자기 업무 하나를 골라 에이전트에게 직접 맡겨 보는</strong> 실전 워크숍입니다.</p>
<p>맡길 업무를 고르는 일부터 결과를 검수하고 고치는 일까지, 코드를 몰라도 따라올 수 있도록 여섯 단계로 구성했습니다.</p></div></div>
<section class="ab-sec" id="aboutCompare"><div class="ab-sec-head"><h3 class="ab-sec-title">airoasting.com과 무엇이 다른가요</h3></div>
<table class="ab-vs"><thead><tr><td></td><th scope="col"><b>고용하라</b><a href="https://airoasting.com/" target="_blank" rel="noopener">airoasting.com <span aria-hidden="true">↗</span></a></th><th scope="col"><b>경영하라</b><span>axroasting.com</span></th></tr></thead><tbody>
<tr><th scope="row">주제</th><td>비즈니스 리더를 위한 Claude·ChatGPT 완전 정복</td><td>비즈니스 리더를 위한 에이전트 위임 실전 워크숍</td></tr>
<tr><th scope="row">질문</th><td>Claude와 ChatGPT를 업무에 어떻게 써야 하나요?</td><td>에이전트에게 업무를 어떻게 맡겨야 하나요?</td></tr>
<tr><th scope="row">구성</th><td>5단계<br>소환, 연결, 계약, 조합, 자율</td><td>6단계<br>선정, 증류, 채용, 실행, 검증, 개선</td></tr>
<tr><th scope="row">결과</th><td>기획, 보고, 분석, 자동화에 AI를 직접 활용합니다</td><td>에이전트에게 업무를 위임하고 90일 운영 계획서를 작성합니다</td></tr>
</tbody></table></section>
<section class="ab-sec" id="aboutWhy" aria-label="만든 이유와 구성 기준"><div class="ab-cards">
<div class="ab-card"><span class="ab-card-tag">목적</span><span class="ab-card-title">왜 만들었나요</span><p>에이전트에게 업무를 맡기려면 목표와 판단 기준, 검수 방법을 먼저 정해야 합니다. 이 결정은 그 업무를 책임지는 리더의 몫입니다.</p><p>그래서 도구 사용법보다 <strong>업무를 맡기고 판단하는 방법</strong>을 먼저 다룹니다.</p></div>
<div class="ab-card"><span class="ab-card-tag">기준</span><span class="ab-card-title">어떻게 구성했나요</span><p>강의가 끝난 뒤에도 혼자 이어 갈 수 있도록 세&nbsp;가지를 지켰습니다.</p>
<ul class="ab-crit"><li><b>진입</b><span>코드를 몰라도 시작할 수 있을 것</span></li><li><b>실무</b><span>지금 회사에서 하는 업무로 실습할 것</span></li><li><b>결과</b><span>단계마다 회사에서 쓸 문서가 남을 것</span></li></ul></div></div></section>
<section class="ab-sec" id="aboutMaker"><p class="ab-eyebrow ab-latin">Builder</p><div class="ab-sec-head"><h3 class="ab-sec-title">만든이</h3></div>
<div class="ab-panel"><div class="ab-maker-head"><span class="ab-avatar"><img src="assets/marks/roasting-seal.png?v=5" alt=""></span><div class="ab-maker-id"><p class="ab-maker-name">강정구 <span>·</span> Jayden Kang</p><p class="ab-maker-role">LINER AI 전략 총괄</p></div><div class="ab-social">
                                <a href="https://www.linkedin.com/in/jayden-kang/" target="_blank" rel="noopener" aria-label="LinkedIn">
                                    <svg viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                </a>
                                <a class="fb" href="https://www.facebook.com/jayden.kang" target="_blank" rel="noopener" aria-label="Facebook">
                                    <svg viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                </a>
                            </div></div>
<p class="ab-maker-bio">전략 컨설팅과 글로벌 사업 현장을 거쳤고, 지금은 경영 리더를 위한 AI 업무 운영체계를 설계합니다. 이 워크숍의 강의와 실습 자료를 직접 만들었습니다.</p>
<ul class="ab-cv">
                            <li><b>LINER</b><span class="ab-role">AI 전략 총괄</span></li>
                            <li><b>국민경제자문회의</b><span class="ab-role">AI경제 정책자문단 위원</span></li>
                            <li><b>IGM세계경영연구원</b><span class="ab-role">겸임교수</span></li>
                            <li><span class="ab-past">전)</span><b>카카오엔터테인먼트</b><span class="ab-role">글로벌사업 본부장(VP)</span></li>
                            <li><span class="ab-past">전)</span><b>라인(LINE)</b><span class="ab-role">태국 사업 최고전략책임(CSO)</span></li>
                            <li><span class="ab-past">전)</span><b>Bain &amp; Company</b><span class="ab-role">이사</span></li>
                            <li><span class="ab-past">전)</span><b>Kearney</b><span class="ab-role">팀장</span></li>
                        </ul></div></section>
<section class="ab-sec" id="aboutChangelog"><p class="ab-eyebrow ab-latin">Changelog</p><div class="ab-sec-head"><h3 class="ab-sec-title">업데이트 내역</h3></div>
<div class="ab-log"><div class="ab-log-item"><div class="ab-log-meta"><span class="ab-ver">v1.0</span><span class="ab-date">2026-12-27</span></div><div><p class="ab-log-title">AX Roasting 공개</p><p class="ab-log-desc">업무 선정부터 개선까지 업무 위임 6단계의 강의 자료와 실습 템플릿을 공개했습니다. 직무기술서, 스킬, 수습 일지, 검수 에이전트, 운영 계획서를 이 사이트에서 차례로 작성할 수 있습니다.</p></div></div></div></section>
<section class="ab-sec" id="aboutLicense"><p class="ab-eyebrow ab-latin">License</p><div class="ab-sec-head"><h3 class="ab-sec-title">저작권 안내</h3><span class="ab-sec-note">Copyright Notice</span></div>
<div class="ab-colophon"><p class="ab-meta">Copyright (c) 2026 AX ROASTING <span class="ab-lic-author">(강정구 / jaydenjkang@gmail.com<button type="button" class="ab-copy" data-copy-text="jaydenjkang@gmail.com" aria-label="이메일 복사" title="이메일 복사"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>)</span><br>v1.0 · 2026-12-27</p>
<p>이 사이트와 강의 자료의 저작권은 작성자에게 있습니다. 인용한 외부 콘텐츠와 글꼴(Pretendard) 등 외부 자산은 각 권리자에게 귀속되며 해당 라이선스가 적용됩니다.</p>
<h4>1. 금지되는 행위</h4><ul><li>사전 서면 동의 없는 복제, 배포, 전송, 2차적 저작물 작성</li><li>상업적 활용 (강의, 교육 자료, 출판, 컨설팅, 사내 교육 포함)</li><li>저작권 표시와 출처 정보의 제거나 변형</li><li>기계학습과 생성형 AI 모델의 학습 데이터로 수집하거나 사용하는 일</li></ul>
<h4>2. 허용되는 사용</h4><ul><li>개인 학습을 위한 열람과 참고</li><li>수강생이 자기 업무에 맞게 양식을 채워 쓰는 일</li><li>저작권법 제28조에 따른 정당한 인용 (출처 URL과 작성자 명시)</li></ul>
<h4>3. 사용 허가 신청</h4><p>상업적으로 사용하거나 2차적 저작물을 만들려면 jaydenjkang@gmail.com으로 사용 목적, 범위, 기간을 적어 신청해 주십시오. 서면 회신으로 승인을 받은 경우에만 허가가 인정됩니다.</p>
<h4>4. 면책 및 준거법</h4><p>이 콘텐츠는 있는 그대로(as-is) 제공되며, 사용으로 발생한 손해에 대해 작성자는 책임을 지지 않습니다. 이 약관은 대한민국법에 따라 해석되며, 사전 고지 후 변경될 수 있습니다.</p>
<h4>5. 작성한 기록</h4><p>직무기술서와 수습 일지처럼 이 사이트에 적은 내용은 지금 쓰는 브라우저에 저장됩니다. 브라우저의 사이트 데이터를 지우면 함께 사라지므로, 남겨 둘 내용은 파일로 내려받아 주십시오.</p></div></section>
</div>
<div class="about-cta-bar"><div class="ab-cta-left"><span class="ab-mini"><img src="assets/marks/roasting-seal.png?v=5" alt=""></span><span class="ab-cta-name">강정구 <span>·</span> Jayden Kang</span><div class="ab-social">
                                <a href="https://www.linkedin.com/in/jayden-kang/" target="_blank" rel="noopener" aria-label="LinkedIn">
                                    <svg viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                </a>
                                <a class="fb" href="https://www.facebook.com/jayden.kang" target="_blank" rel="noopener" aria-label="Facebook">
                                    <svg viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                </a>
                            </div></div><a href="#p/curriculum" class="about-cta-btn"><span class="cta-prefix">강의</span>커리큘럼 보기 →</a></div>
</div></div></div>`;
  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', HTML);
  var overlay = document.getElementById('aboutOverlay');
  var modalBody = overlay.querySelector('.about-modal-body');
  (function () {
    var links = [].slice.call(overlay.querySelectorAll('[data-about-nav]'));
    if (!links.length || !modalBody) return;
    var sections = links.map(function (a) {
      return { link: a, node: document.getElementById(a.getAttribute('data-about-nav')) };
    }).filter(function (s) { return s.node; });

    function mark(active) {
      sections.forEach(function (s) {
        var on = s.link === active;
        s.link.classList.toggle('is-on', on);
        if (on) s.link.setAttribute('aria-current', 'true');
        else s.link.removeAttribute('aria-current');
      });
    }
    sections.forEach(function (s) {
      s.link.addEventListener('click', function (e) {
        e.preventDefault();
        var top = s.node.getBoundingClientRect().top - modalBody.getBoundingClientRect().top + modalBody.scrollTop;
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        modalBody.scrollTo({ top: Math.max(0, top - 18), behavior: reduce ? 'auto' : 'smooth' });
        mark(s.link);
      });
    });
    var ticking = false;
    modalBody.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var edge = modalBody.getBoundingClientRect().top + 90;
        var current = sections[0].link;
        sections.forEach(function (s) {
          if (s.node.getBoundingClientRect().top <= edge) current = s.link;
        });
        // 끝까지 내리면 마지막 항목을 켠다. 짧은 섹션은 임계선에 닿지 않는다
        if (modalBody.scrollTop + modalBody.clientHeight >= modalBody.scrollHeight - 4) {
          current = sections[sections.length - 1].link;
        }
        mark(current);
      });
    }, { passive: true });
  })();


  var closeBtn = document.getElementById('aboutClose');
  var opener = null;
  function setOpen(open) {
    if (open === document.body.classList.contains('about-open')) return;
    document.body.classList.toggle('about-open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    // 창이 열려 있는 동안 뒤 화면은 누르거나 탭으로 옮겨 갈 수 없다
    [].forEach.call(document.body.children, function (el) { if (el !== overlay) el.inert = open; });
    if (open) { opener = document.activeElement; modalBody.scrollTop = 0; closeBtn.focus(); }
    else if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  // 첫 화면은 다시 그려질 때가 있어 문서에서 한 번에 받는다
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-about-open]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setOpen(true);
    // 값이 있으면 그 구역부터 보여 준다
    var to = a.getAttribute('data-about-open') && document.getElementById(a.getAttribute('data-about-open'));
    if (to) modalBody.scrollTop = to.getBoundingClientRect().top - modalBody.getBoundingClientRect().top - 18;
  });
  closeBtn.addEventListener('click', function () { setOpen(false); });
  overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.closest('.about-cta-btn')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  // 이메일 복사 버튼
  document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
    var originalHtml = btn.innerHTML;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy-text');
      var done = function () {
        btn.classList.add('copied');
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
        setTimeout(function () { btn.classList.remove('copied'); btn.innerHTML = originalHtml; }, 1400);
      };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (_) {}
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else { fallback(); }
    });
  });


  if (new URLSearchParams(location.search).has('about')) setOpen(true);
})();
