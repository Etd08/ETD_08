(function (CR) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  CR.createVisuals = canvas => {
    const g = canvas.getContext('2d');
    let W = 0, H = 0, t = 0, wall = 0;
    const balls = [], drops = [], stars = [];
    const addBalls = n => { for (let i = 0; i < n && balls.length < 70; i++) balls.push({ x: rnd(.1, .9), y: rnd(.1, .6), vx: rnd(-.3, .3), vy: rnd(-.3, .3) }); };
    addBalls(22);
    for (let i = 0; i < 130; i++) { drops.push({ x: Math.random(), y: Math.random() }); stars.push({ x: rnd(-1, 1), y: rnd(-1, 1) }); }

    function size() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const line = (pts, c, w = 1.5) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
    const ring = (x, y, r, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); };
    const label = (text, y) => { g.fillStyle = '#c9c4e8'; g.font = '11px monospace'; g.fillText(text, 10, y); };

    const scenes = {
      time(s, on, dt, rt) {
        const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .36;
        for (let i = 0; i < 4; i++) ring(cx, cy, R - i * 14, 'rgba(167,139,250,.35)');
        [1, 1 / 12, 3].forEach((k, i) => { const a = rt.clock * k * .6 - 1.57; line([[cx, cy], [cx + Math.cos(a) * (R - i * 18), cy + Math.sin(a) * (R - i * 18)]], ['#fff', '#a78bfa', '#4fe3ff'][i], 3 - i); });
        if (on.deja) ring(cx + Math.sin(wall * 3) * 14, cy, R + 10, '#f472b6', 2);
        if (on.slow_bullet) for (let i = 1; i < 9; i++) dot(cx + Math.cos(t - i * .12) * R * 1.2, cy + Math.sin(t - i * .12) * R * 1.2, 9 - i, `rgba(79,227,255,${1 - i / 9})`);
        const c = Math.floor(((rt.clock % 86400) + 86400) % 86400);
        label('FACILITY CLOCK ' + [c / 3600, c / 60 % 60, c % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':'), H - 12);
      },
      phys(s, on, dt) {
        const v = s.v, step = dt * s.d.time, r = 7;
        balls.forEach((b, i) => {
          b.vy += v.gravity / 100 * step * .9;
          if (v.magnet) { b.vx += (.5 - b.x) * v.magnet * .08 * step; b.vy += (.5 - b.y) * v.magnet * .08 * step; }
          const drag = Math.max(0, 1 - v.friction / 100 * Math.abs(step) * 1.5); b.vx *= drag; b.vy *= drag;
          b.x += b.vx * step; b.y += b.vy * step;
          const e = v.elastic || on.zero_g ? 1 : .8;
          if (b.x < .03 || b.x > .97) { b.x = Math.min(.97, Math.max(.03, b.x)); b.vx *= -e; }
          if (b.y < .04 || b.y > .96) { b.y = Math.min(.96, Math.max(.04, b.y)); b.vy *= -e; }
          b.vx = Math.max(-2, Math.min(2, b.vx)); b.vy = Math.max(-2, Math.min(2, b.vy));
          dot(b.x * W, b.y * H, r, on.perpetual ? '#fde047' : `hsl(${210 + i * 4},85%,68%)`);
        });
        if (v.magnet) ring(W / 2, H / 2, 10 + v.magnet * .5, '#60a5fa', 2);
        if (on.mag_nest) for (let i = 0; i < 6; i++) ring(W / 2, H / 2, 30 + i * 9 + Math.sin(wall * 2 + i) * 4, 'rgba(79,227,255,.4)');
        if (on.ceiling) line([[0, 4], [W, 4]], '#f472b6', 5);
        label(`SPHERES ${balls.length}   G ${v.gravity}%`, H - 12);
      },
      weather(s, on, dt, rt) {
        const v = s.v, step = dt * s.d.time;
        const sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, `hsla(${220 - v.temp * 2},60%,22%,.7)`); sky.addColorStop(1, 'transparent'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 2 + v.humid / 10; i++) { const x = (((i * 97 + t * (10 + v.wind * 2)) % (W + 120)) + W + 120) % (W + 120) - 60; dot(x, 30 + i % 3 * 14, 26, 'rgba(180,175,220,.18)'); }
        const wet = rt.rain > 0 ? drops.length : v.humid > 60 ? (v.humid - 50) * 2.6 : 0, snow = v.temp <= 0;
        drops.forEach((p, i) => {
          if (i >= wet) return;
          p.y += step * (snow ? .15 : .9); p.x += step * v.wind / 200;
          p.x = (p.x % 1 + 1) % 1; p.y = (p.y % 1 + 1) % 1;
          if (snow) dot(p.x * W, p.y * H, on.blizzard ? 3 : 2, '#fff');
          else line([[p.x * W, p.y * H], [p.x * W - v.wind * .1, p.y * H - 10]], on.clock_rain ? '#c4b5fd' : '#4fe3ff');
        });
        if (v.charge > 60 && (on.still_storm || Math.random() < .03)) {
          let x = W * .6, pts = [[x, 30]];
          for (let y = 55, i = 0; y < H; y += 28, i++) pts.push([x += on.still_storm ? (i % 2 ? 22 : -16) : rnd(-24, 24), y]);
          line(pts, '#fef08a', on.still_storm ? 4 : 2);
        }
        if (on.aurora) for (let k = 0; k < 3; k++) { const pts = []; for (let x = 0; x <= W; x += 12) pts.push([x, 60 + k * 22 + Math.sin(x / 40 + wall + k) * 16]); line(pts, ['#34d39988', '#4fe3ff88', '#f472b688'][k], 10); }
        if (on.heat_mirage) for (let y = H * .65; y < H; y += 10) line([[0, y], [W / 2, y + Math.sin(wall * 5 + y) * 4], [W, y]], 'rgba(251,146,60,.5)');
        if (on.reverse_rain) label('▲ PRECIPITATION ASCENDING', 18);
        label(`${v.temp}°C   ${wet ? (snow ? 'SNOW' : 'RAIN') : 'CLEAR'}`, H - 12);
      },
      space(s, on, dt) {
        const v = s.v, cx = W / 2, cy = H / 2, z = v.zoom / 100, step = dt * s.d.time;
        stars.forEach(p => {
          if (v.warp) { p.x *= 1 + step * 1.2; p.y *= 1 + step * 1.2; if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.hypot(p.x, p.y) < .03) { p.x = rnd(-.8, .8); p.y = rnd(-.8, .8); } }
          const x = cx + p.x * cx, y = cy + p.y * cy;
          if (v.warp) line([[x, y], [x + p.x * 22, y + p.y * 22]], '#c7d2fe'); else dot(x, y, .9, '#c7d2fe');
        });
        const base = Math.min(W, H) * .09 * z;
        for (let i = 0; i < 4; i++) {
          const R = base * (1.4 + i) * (1 - v.sing / 250), a = t * v.orbit / 100 / (i + 1) * 1.6 + i * 2;
          g.strokeStyle = 'rgba(129,140,248,.3)'; g.beginPath(); g.ellipse(cx, cy, R, R * .55, 0, 0, 7); g.stroke();
          dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .55, (4 + i) * z, `hsl(${i * 80 + 180},80%,65%)`);
        }
        if (v.sing) { dot(cx, cy, 4 + v.sing * .28 * z, '#000'); ring(cx, cy, 6 + v.sing * .28 * z, '#a78bfa', 2); } else dot(cx, cy, 9 * z, '#fde68a');
        if (on.lens) ring(cx, cy, (18 + v.sing * .4) * z, '#fff', 4);
        if (on.event_horizon) { g.strokeStyle = '#34d399'; g.lineWidth = 2; g.strokeRect(cx - 50, cy - 50, 100, 100); }
        if (v.beacon) ring(cx, cy, (wall * 60) % (W / 2), '#4fe3ff');
        if (on.first_contact) ring(W - 30, 30, (wall * 30) % 26, '#f472b6', 3);
        if (on.rewind_orbit) label('◀ RETROGRADE', 18);
        label(`ZOOM ${v.zoom}%`, H - 12);
      },
      system(s, on) {
        const d = s.d, bars = [['LOAD', d.load, 200], ['CAPACITY', d.cap, 200], ['HEAT', Math.round(d.heat), 100], ['STABILITY', d.stab, 100]];
        bars.forEach(([name, val, max], i) => {
          const y = 28 + i * (H - 60) / 4, bad = name === 'HEAT' ? val > 70 : name === 'STABILITY' ? val < 50 : name === 'LOAD' && val > d.cap;
          label(`${name}  ${val}`, y);
          for (let k = 0; k < 30; k++) { g.fillStyle = k / 30 < val / max ? (bad ? '#fb7185' : '#34d399') : '#ffffff12'; g.fillRect(10 + k * (W - 20) / 30, y + 6, (W - 20) / 30 - 2, 14); }
        });
        if (on.fortress) { g.strokeStyle = '#34d399'; g.lineWidth = 4; g.strokeRect(3, 3, W - 6, H - 6); }
        if (on.overdrive) label('» OVERDRIVE «', H - 8);
        if (on.silent) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); label('SILENT RUNNING', H / 2); }
      },
      unknown(s, on) {
        const v = s.v, pts = [], echo = [];
        for (let x = 0; x <= W; x += 3) {
          const a = x / W * Math.max(1, v.freq) * 6.283 + wall * 3;
          pts.push([x, H / 2 + Math.sin(a) * v.amp * H / 260 + (v.freq === 8 ? 0 : rnd(-5, 5))]);
          echo.push([x, H / 2 + Math.sin(a + v.phase * Math.PI / 180) * v.amp * H / 300]);
        }
        line(echo, 'rgba(244,114,182,.45)'); line(pts, on.eight ? '#f9a8d4' : '#8b5cf6', 2);
        if (on.open_door) { g.fillStyle = '#000'; g.fillRect(W / 2 - 34, H / 2 - 60, 68, 120); g.strokeStyle = '#f9a8d4'; g.strokeRect(W / 2 - 34, H / 2 - 60, 68, 120); }
        if (on.ghost) { const x = W * .8 + Math.sin(wall) * 10; dot(x, H / 2 - 30, 12, '#ffffff33'); g.fillRect(x - 13, H / 2 - 16, 26, 48); }
        if (on.mirror) label('REPLY INVERTED', 18);
        label(v.seal ? 'CHAMBER SEALED' : 'SEAL OPEN', H - 12);
      }
    };

    return {
      addBalls, size,
      draw(dept, s, rt, dt, reduced) {
        if (!W) size();
        if (!W) return;
        wall += reduced ? 0 : dt; t += dt * s.d.time;
        const on = {}; rt.active.forEach(c => on[c.id] = true);
        // Temporal echo keeps part of the last frame.
        const keep = reduced ? 0 : s.v.echo / 115;
        g.fillStyle = `rgba(6,5,14,${1 - keep})`; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(139,92,246,.09)'; g.lineWidth = 1;
        for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        scenes[dept](s, on, Math.min(dt, .05), rt);
      }
    };
  };
})(window.CR);
