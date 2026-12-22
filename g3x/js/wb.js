/* Massa en zwaartepunt P2008JC MkII OO-KWO, naar het W&B-rekenblad van het toestel (versie 04-25).
   Armen in mm vanaf het referentievlak. Alleen om te oefenen: het weegrapport en het AFM hebben voorrang. */
window.G3X = window.G3X || {};
(function () {
  const D = { rev: '04-25', mtow: 650, empty: 424, emptyCg: 0.198, lemac: 1566, mac: 1373, fwd: 0.20, aft: 0.30, armSeat: 1800, armBag: 2417, armFuel: 2209, maxBag: 20, maxFuel: 120, density: 0.72, burn: 20 };
  D.emptyArm = D.lemac + D.emptyCg * D.mac;
  // toestand met een bepaalde hoeveelheid brandstof
  const at = (l, fuelL) => {
    const rows = [[D.empty, D.emptyArm], [l.pilot, D.armSeat], [l.pax, D.armSeat], [l.bag, D.armBag], [fuelL * D.density, D.armFuel]];
    const kg = rows.reduce((t, r) => t + r[0], 0), arm = rows.reduce((t, r) => t + r[0] * r[1], 0) / kg, cg = (arm - D.lemac) / D.mac;
    return { fuelL, kg, arm, cg, over: kg > D.mtow + 1e-6, out: cg < D.fwd - 1e-9 ? 'FWD' : cg > D.aft + 1e-9 ? 'AFT' : null };
  };
  const calc = l => {
    const endFuel = Math.max(0, l.fuelL - l.hours * l.burn);
    const r = { start: at(l, l.fuelL), end: at(l, endFuel), zero: at(l, 0), short: l.hours * l.burn > l.fuelL, bagOver: l.bag > D.maxBag, fuelOver: l.fuelL > D.maxFuel };
    r.ok = !r.start.over && !r.start.out && !r.end.out && !r.short && !r.bagOver && !r.fuelOver;
    r.maxFuelL = U0((D.mtow - r.zero.kg) / D.density);
    return r;
  };
  const U0 = v => Math.max(0, Math.min(D.maxFuel, Math.floor(v + 1e-6)));
  // omhullende met de lijn van start tot lege tanks
  const chart = l => {
    const r = calc(l), W = 460, H = 250, x0 = 0.17, x1 = 0.33, y0 = 420, y1 = Math.max(680, Math.ceil(r.start.kg / 20) * 20 + 20);
    const X = c => (44 + (Math.max(x0, Math.min(x1, c)) - x0) / (x1 - x0) * (W - 58)).toFixed(1), Y = k => (H - 30 - (k - y0) / (y1 - y0) * (H - 44)).toFixed(1);
    const line = Array.from({ length: 21 }, (_, i) => at(l, l.fuelL * (1 - i / 20))).map(p => X(p.cg) + ',' + Y(p.kg)).join(' ');
    const dot = (p, col, lab, dy) => `<circle cx="${X(p.cg)}" cy="${Y(p.kg)}" r="5" fill="${p.over || p.out ? '#ff3131' : col}" stroke="#000"/><text x="${+X(p.cg) + 10}" y="${+Y(p.kg) + dy}" fill="#fff" font-size="12">${lab}</text>`;
    const gx = [0.18, 0.20, 0.22, 0.24, 0.26, 0.28, 0.30, 0.32], gy = []; for (let k = 450; k < y1; k += 50) gy.push(k);
    return `<svg class="wb-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="CG envelope">
      ${gx.map(g => `<line x1="${X(g)}" x2="${X(g)}" y1="14" y2="${H - 30}" stroke="#1f2733"/><text x="${X(g)}" y="${H - 15}" fill="#8c9bb0" font-size="11" text-anchor="middle">${Math.round(g * 100)}%</text>`).join('')}
      ${gy.map(k => `<line x1="44" x2="${W - 14}" y1="${Y(k)}" y2="${Y(k)}" stroke="#1f2733"/><text x="38" y="${+Y(k) + 4}" fill="#8c9bb0" font-size="11" text-anchor="end">${k}</text>`).join('')}
      <rect x="${X(D.fwd)}" y="${Y(D.mtow)}" width="${(X(D.aft) - X(D.fwd)).toFixed(1)}" height="${(Y(D.empty) - Y(D.mtow)).toFixed(1)}" fill="rgba(40,224,44,.10)" stroke="#28e02c" stroke-width="2"/>
      <polyline points="${line}" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="5 4"/>
      ${dot(r.zero, '#8c9bb0', 'Zero fuel', 15)}${dot(r.end, '#22d3ee', 'Landing', 4)}${dot(r.start, '#fff', 'Take-off', -6)}
      <text x="${W - 14}" y="${H - 2}" fill="#8c9bb0" font-size="11" text-anchor="end">CG (% MAC) · kg</text></svg>`;
  };
  G3X.wb = { D, at, calc, chart };
})();
