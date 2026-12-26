// 첫 화면의 시계탑 앞길. 걷는 사람, 자전거, 유모차, 개와 산책하는 사람이 지나다닌다(2026-12-26 사용자 요청).
// 걸음은 몸이 나아간 만큼 디딘 발이 뒤로 물러나도록 계산해, 발이 땅에서 미끄러지지 않는다.
// 인물은 키 95, 발 y=120, 서 있는 곳 x=40, 오른쪽을 보는 좌표로 그리고 시계탑 좌표로 옮긴다.
window.startStreet = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const make = (parent, name, tag = "path") => { const n = document.createElementNS(NS, tag); if (name) n.setAttribute("class", name); parent.append(n); return n; };
  const set = (n, d) => n.setAttribute("d", d);
  const p2 = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // 두 마디 관절. bend 1은 무릎처럼 앞으로, -1은 팔꿈치처럼 뒤로 굽는다
  const joint = (a, b, l1, l2, bend = 1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), th = Math.atan2(dy, dx);
    const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const c = [th - al, th + al].map((r) => [a[0] + l1 * Math.cos(r), a[1] + l1 * Math.sin(r)]);
    return (c[0][0] - c[1][0]) * bend > 0 ? c[0] : c[1];
  };
  // 팔다리: 양옆 두 선 사이를 옷 색으로 채운다
  const limb = (parent, width, tone) => {
    const g = make(parent, "", "g"), fill = make(g, tone + " flat"), line = make(g, "ink");
    return { g, draw(s, m, e) {
      const mid = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2], c = [m[0] + 0.55 * (m[0] - mid[0]), m[1] + 0.55 * (m[1] - mid[1])];
      const P = Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [0, 1].map((k) => u * u * s[k] + 2 * u * t * c[k] + t * t * e[k]); });
      const side = (sign) => P.map((p, i) => { const q = P[Math.min(8, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * width * 0.5 * sign, p[1] + (dx / l) * width * 0.5 * sign]; });
      const L = side(1).map(p2), R = side(-1).map(p2);
      set(fill, `M${L.join("L")}L${R.slice().reverse().join("L")}Z`); set(line, `M${L.join("L")}M${R.join("L")}`);
    } };
  };
  const shoe = (node, a, deg) => {
    const r = (deg * Math.PI) / 180, S = (x, y) => p2([a[0] + x * Math.cos(r) - y * Math.sin(r), a[1] + x * Math.sin(r) + y * Math.cos(r)]);
    set(node, `M${S(-2, -1)} L${S(4.6, -0.4)} Q${S(7, 0.4)} ${S(6, 1.6)} L${S(-1.8, 1.6)} Z`);
  };
  // 걸음: 디딘 발은 이동 속도 그대로 뒤로 가고, 엉덩이 높이는 디딘 다리가 닿는 만큼 정해진다
  const walk = (period, stride = 24) => {
    const duty = 0.62, reach = 45.2, ankleY = 118.4;
    const foot = (u) => {
      u = ((u % 1) + 1) % 1;
      if (u < duty) {
        const peel = 15 * smooth(duty - 0.14, duty, u), th = (peel * Math.PI) / 180, px = 44.2 + stride / 2 - (stride * u) / duty;
        return { ankle: [px - 4.2 * Math.cos(th) + 1.6 * Math.sin(th), 120 - 4.2 * Math.sin(th) - 1.6 * Math.cos(th)], pitch: peel, stance: true };
      }
      const s = (u - duty) / (1 - duty);
      return { ankle: [40 - stride / 2 + stride * s * s * s * (10 - 15 * s + 6 * s * s), ankleY - 3.4 * Math.pow(Math.sin(Math.PI * s), 1.2)], pitch: 15 * Math.pow(1 - smooth(0, 0.55, s), 1.4) };
    };
    return { period, stride, speed: stride / (duty * period), pose(phase) {
      const feet = [foot(phase), foot(phase + 0.5)];
      let y = ankleY - reach;
      feet.forEach((o) => { if (o.stance) y = Math.max(y, o.ankle[1] - Math.sqrt(reach * reach - (o.ankle[0] - 40) ** 2)); });
      const hip = [40, y];
      feet.forEach((o) => (o.knee = joint(hip, o.ankle, 23, 23)));
      return { hip, feet, front: feet[0].ankle[0] >= feet[1].ankle[0] ? 0 : 1, bob: y - ankleY + reach };
    } };
  };
  const hairs = {
    short: (x, y) => `M${x - 5} ${y + 1} Q${x - 6} ${y - 6.5} ${x + 1} ${y - 6.4} Q${x + 5} ${y - 6} ${x + 4.6} ${y - 2} Q${x} ${y - 3.4} ${x - 1.6} ${y - 0.6} L${x - 2.6} ${y + 2.4} Z`,
    long: (x, y) => `M${x + 4.6} ${y - 2} Q${x + 4} ${y - 7} ${x - 1} ${y - 6.6} Q${x - 7} ${y - 5.6} ${x - 6.4} ${y + 3} Q${x - 6.6} ${y + 9} ${x - 8} ${y + 11.5} Q${x - 3} ${y + 12} ${x - 2.4} ${y + 6} L${x - 1.6} ${y - 1.4} Q${x + 1.6} ${y - 1.8} ${x + 4.6} ${y - 2} Z`,
    bun: (x, y) => `M${x + 4.6} ${y - 2} Q${x + 4} ${y - 7} ${x - 1} ${y - 6.6} Q${x - 4} ${y - 6.4} ${x - 5} ${y - 4} A3.4 3.4 0 1 0 ${x - 5} ${y + 2} L${x - 2} ${y + 1} Q${x - 1} ${y - 2.6} ${x + 4.6} ${y - 2} Z`,
    hat: (x, y) => `M${x - 7} ${y - 3} L${x + 7.4} ${y - 3} Q${x + 4.6} ${y - 4.4} ${x + 4.2} ${y - 8} Q${x} ${y - 11} ${x - 4} ${y - 8} Q${x - 4.4} ${y - 4.4} ${x - 7} ${y - 3} Z`,
    helmet: (x, y) => `M${x - 6} ${y - 1.6} Q${x - 6} ${y - 8.4} ${x + 1} ${y - 8} Q${x + 6.4} ${y - 7} ${x + 6} ${y - 2.6} Z`,
  };
  // 걷는 사람. hold가 있으면 그 위치를 두 손(또는 한 손)으로 잡는다
  const person = (g, { coat, legs: trousers, hair, hairTone = "ink-fill", hem = 90, hold, both, scarf }) => {
    const far = limb(g, 3.8, coat), legs = [limb(g, 4.6, trousers), limb(g, 4.6, trousers)], shoes = [make(g, "ink-fill"), make(g, "ink-fill")];
    const body = make(g, coat + " ink"), head = make(g, "skin ink", "ellipse"), top = make(g, hairTone), wrap = scarf && make(g, scarf + " ink"), near = limb(g, 3.8, coat);
    head.setAttribute("rx", 4); head.setAttribute("ry", 5);
    let swing = 0;
    return (p, dt) => {
      const b = p.bob;
      p.feet.forEach((o, i) => { legs[i].draw(p.hip, o.knee, o.ankle); shoe(shoes[i], o.ankle, o.pitch); });
      if (g.frontLeg !== p.front) { g.frontLeg = p.front; g.insertBefore(legs[p.front].g, body); g.insertBefore(shoes[p.front], body); }
      const knee = p.feet[p.front].knee, rear = p.feet[1 - p.front], x = Math.max(knee[0] + 2.6, 46.4), back = Math.min(32.6, rear.knee[0] - 2.6);
      set(body, `M35 ${42 + b} Q40 ${38.6 + b} 46 ${42 + b} L${(x - 0.8).toFixed(1)} ${70 + b} Q${x.toFixed(1)} ${80 + b} ${(x + (hem - 84) * 0.12).toFixed(1)} ${hem} L${(back - (hem - 84) * 0.12).toFixed(1)} ${hem + 1} L33.4 ${68 + b} Z`);
      const hx = 42.4, hy = 33.6 + b;
      head.setAttribute("cx", hx); head.setAttribute("cy", hy.toFixed(1)); set(top, hairs[hair](hx, +hy.toFixed(1)));
      if (wrap) set(wrap, `M${hx - 5} ${hy + 5} Q${hx} ${hy + 8} ${hx + 4.4} ${hy + 5} L${hx + 4.6} ${hy + 8.4} Q${hx - 1} ${hy + 11} ${hx - 5.4} ${hy + 8.6} L${hx - 12 - swing * 3} ${hy + 14} L${hx - 13 - swing * 3} ${hy + 10.6} Z`);
      const target = (p.feet[0].ankle[0] - 40) / 12;
      swing += (target - swing) * Math.min(1, dt * 9);
      const s = [41, 44 + b], arm = (k) => { const a = k * 0.34, e = [s[0] + 15 * Math.sin(a), s[1] + 15 * Math.cos(a)]; return [e, [e[0] + 15 * Math.sin(a + 0.22), e[1] + 15 * Math.cos(a + 0.22)]]; };
      const grip = hold && [hold[0], hold[1]], [e1, h1] = arm(-swing), [e2, h2] = arm(swing);
      if (both) far.draw(s, joint(s, grip, 17, 17, -1), grip); else far.draw(s, e2, h2);
      if (grip) near.draw(s, joint(s, grip, 17, 17, -1), grip); else near.draw(s, e1, h1);
      return { near: grip || h1, far: both ? grip : h2 };
    };
  };
  const spokes = (cx, cy, r, turn, n) => Array.from({ length: n }, (_, k) => { const a = turn + (k * Math.PI) / n, x = r * Math.cos(a), y = r * Math.sin(a); return `M${(cx - x).toFixed(1)} ${(cy - y).toFixed(1)} L${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}`; }).join(" ");
  const ring = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const walker = (g, gait, look, extra) => { const draw = person(g, look); let phase = Math.random(); return { speed: gait.speed, step(dt) { phase += dt / gait.period; const hands = draw(gait.pose(phase), dt); extra?.(hands); } }; };

  const cast = {
    // 서류 가방을 든 사람
    briefcase(g) {
      const look = { coat: "navy", legs: "deep", hair: "hat", hem: 88 };
      let bag, grip;
      return walker(g, walk(1.02), look, ({ near: [x, y] }) => { grip ||= make(g, "ink"); bag ||= make(g, "gold ink"); set(grip, `M${x - 3} ${y + 3} Q${x} ${y - 1} ${x + 3} ${y + 3}`); set(bag, `M${x - 9} ${y + 3} H${x + 9} V${y + 15} H${x - 9} Z`); });
    },
    // 목도리를 두른 사람
    scarf: (g) => walker(g, walk(0.94, 23), { coat: "sky", legs: "deep", hair: "long", hem: 99, scarf: "gold" }),
    // 유모차를 미는 사람
    stroller(g) {
      const draw = person(g, { coat: "mist", legs: "deep", hair: "bun", hem: 86, hold: [56, 71], both: true }), gait = walk(1.08, 22);
      set(make(g, "ink"), "M56 71 L69 93 M53.500 69.500 L58 72.500 M72 101 L95 113 M97 101 L74 113");
      set(make(g, "gold ink"), "M66 85 A19 19 0 0 1 85 66 L85 85 Z"); set(make(g, "ink"), "M85 85 L71.500 71.600 M85 85 L77 67.600");
      set(make(g, "navy ink"), "M66 85 H104 Q103 102 90 102 H80 Q67 102 66 85 Z");
      const wheels = make(g, "deep ink"), spoke = make(g, "ink thin");
      set(wheels, `${ring(74, 113, 7)} ${ring(95, 113, 7)}`);
      let phase = 0.3;
      return { speed: gait.speed, step(dt, go) { phase += dt / gait.period; draw(gait.pose(phase), dt); set(spoke, `${spokes(74, 113, 7, go / 7, 3)} ${spokes(95, 113, 7, go / 7, 3)}`); } };
    },
    // 개와 산책하는 사람
    dog(g) {
      const gait = walk(0.98), pup = make(g, "", "g"), look = { coat: "slate", legs: "deep", hair: "short", hem: 82, hold: [55, 69] };
      const back = [make(pup, "leg"), make(pup, "leg")], body = make(pup, "mist ink"), front = [make(pup, "leg"), make(pup, "leg")], ear = make(pup, "deep ink"), tail = make(pup, "leg"), leash = make(g, "leash"), draw = person(g, look);
      const trot = 0.52, duty = 0.6, S = gait.speed * trot * duty;
      let phase = 0, beat = 0, time = 0;
      const paw = (x, u) => { u = ((u % 1) + 1) % 1; if (u < duty) return [x + S / 2 - (S * u) / duty, 119.4]; const s = (u - duty) / (1 - duty); return [x - S / 2 + S * s * s * (3 - 2 * s), 119.4 - 3.4 * Math.sin(Math.PI * s)]; };
      return { speed: gait.speed, step(dt) {
        phase += dt / gait.period; beat += dt / trot; time += dt;
        const { near } = draw(gait.pose(phase), dt), y = -0.7 * Math.abs(Math.sin(2 * Math.PI * beat)), wag = Math.sin(time * 13) * 2.4;
        [[back[0], 82, 0], [back[1], 104, 0.5], [front[0], 82, 0.5], [front[1], 104, 0]].forEach(([n, x, o]) => { const f = paw(x, beat + o), h = [x, 104 + y]; set(n, `M${p2(h)} L${p2(joint(h, f, 8.4, 8.4, x < 90 ? -1 : 1))} L${p2(f)} h2.600`); });
        set(body, `M78 ${101 + y} Q78 ${96 + y} 84 ${95.6 + y} L101 ${95 + y} Q105 ${92 + y} 106 ${88 + y} Q108 ${83.6 + y} 113 ${85 + y} L120.500 ${89 + y} Q121.500 ${92 + y} 118 ${92.6 + y} L113 ${93.4 + y} Q111 ${100 + y} 108 ${104 + y} Q105 ${108 + y} 98 ${106 + y} L86 ${106 + y} Q78 ${107 + y} 78 ${101 + y} Z`);
        set(ear, `M108 ${86 + y} Q104.500 ${88 + y} 105.500 ${94 + y} Q109 ${93.500 + y} 110.500 ${87 + y} Z`);
        set(tail, `M79 ${98 + y} Q74 ${94 + y} ${(73 + wag).toFixed(1)} ${87 + y}`);
        set(leash, `M${p2(near)} Q82 ${90 + y} 106 ${97 + y} L111 ${98.500 + y}`);
      } };
    },
    // 자전거 탄 사람
    bicycle(g) {
      const wheels = make(g, "ink"), spoke = make(g, "ink thin"), far = limb(g, 4.6, "deep"), farShoe = make(g, "ink-fill"), frame = make(g, "frame");
      const near = limb(g, 4.6, "deep"), crank = make(g, "ink"), nearShoe = make(g, "ink-fill"), body = make(g, "sky ink"), head = make(g, "skin ink", "ellipse"), arm = limb(g, 3.8, "sky");
      set(wheels, `${ring(13, 104, 16)} ${ring(69, 104, 16)}`);
      set(frame, "M13 104 L38 105 L31 79 Z M32.500 84 L58 82 L38 105 M57 76 L69 104 M57 76 Q58 71.500 63 72.500 M26 78 H36");
      set(make(g, "gold ink"), hairs.helmet(49, 34.4)); g.append(arm.g);
      head.setAttribute("cx", 49); head.setAttribute("cy", 34.8); head.setAttribute("rx", 4); head.setAttribute("ry", 5);
      set(body, "M41 41.500 Q46 39.500 49 43.500 Q46 60 37.500 77 L26 76 Q28 56 41 41.500 Z");
      arm.draw([45, 46], joint([45, 46], [61, 72], 16, 16, -1), [61, 72]);
      return { speed: 118, step(dt, go) {
        const a = go / 38, pedal = (r) => [38 + 7.4 * Math.cos(r), 105 + 7.4 * Math.sin(r)], hip = [31, 74];
        [[near, nearShoe, pedal(a)], [far, farShoe, pedal(a + Math.PI)]].forEach(([leg, sole, q]) => { const ankle = [q[0] - 2, q[1] - 2]; leg.draw(hip, joint(hip, ankle, 22, 22), ankle); shoe(sole, ankle, 6); });
        set(crank, `M${p2(pedal(a))} L${p2(pedal(a + Math.PI))}`);
        set(spoke, `${spokes(13, 104, 16, go / 16, 4)} ${spokes(69, 104, 16, go / 16, 4)}`);
      } };
    },
  };
  // 이름, 처음 서 있는 곳(보이는 폭에 대한 비율), 처음 방향, 발밑 그림자(가운데 x와 반지름)
  const lineup = [["scarf", 0.66, -1, [[40, 13]]], ["briefcase", 0.27, 1, [[40, 13]]], ["stroller", 0.88, -1, [[40, 12], [85, 20]]], ["dog", 0.06, 1, [[40, 12], [95, 19]]], ["bicycle", 0.46, 1, [[41, 36]]]];
  const GROUND = 1566; // 모두 이 바닥선을 딛는다. site.js 시계탑의 밝은 지면선과 같은 높이

  return () => {
    const svg = document.querySelector(".street");
    if (!svg || svg.step) return;
    const stage = svg.closest(".cover-front") || svg.parentElement;
    let range = [-1100, 2100], seen = true, last = 0;
    const measure = () => { const m = svg.getScreenCTM(), r = stage.getBoundingClientRect(); if (m && m.a) range = [(r.left - m.e) / m.a - 130, (r.right - m.e) / m.a + 130]; };
    measure();
    // 좁은 화면에서는 한 사람을 줄여 서로 붙지 않게 한다
    const narrow = range[1] - range[0] < 2400, SIZE = narrow ? 2 : 1.8;
    const actors = lineup.filter(([name]) => !narrow || !["scarf", "briefcase"].includes(name)).map(([name, at, dir, shadows]) => { const g = make(svg, "passer", "g"); shadows.forEach(([x, rx]) => { const e = make(g, "shadow", "ellipse"); e.setAttribute("cx", x); e.setAttribute("cy", 121); e.setAttribute("rx", rx); e.setAttribute("ry", 1.5); }); return { g, dir, x: range[0] + 130 + (range[1] - range[0] - 260) * at, go: 0, wait: 0, ...cast[name](g) }; });
    const step = (dt) => actors.forEach((a) => {
      if (a.wait > 0) { a.wait -= dt; return; }
      const move = a.speed * dt;
      a.go += move; a.x += a.dir * move * SIZE;
      // 길 끝을 벗어나면 잠시 뒤 반대로 돌아온다
      if (a.dir > 0 ? a.x > range[1] : a.x < range[0]) { a.dir *= -1; a.x = a.dir > 0 ? range[0] : range[1]; a.wait = 1 + Math.random() * 5; }
      a.step(dt, a.go);
      a.g.setAttribute("transform", `translate(${a.x.toFixed(2)} ${GROUND}) scale(${a.dir * SIZE} ${SIZE}) translate(-40 -120)`);
    });
    step(0.001);
    svg.step = step;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    new ResizeObserver(measure).observe(stage);
    new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(stage);
    const tick = (now) => {
      if (!svg.isConnected) return;
      if (seen && !svg.paused) step(Math.min(0.05, (now - last) / 1000));
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame((now) => { last = now; tick(now); });
  };
})();
