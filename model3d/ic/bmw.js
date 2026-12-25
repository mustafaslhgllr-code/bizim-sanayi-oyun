// BMW M4 (F82): modelin kendi iç döşemesi
export default {
  goz: [.36, 1.13, -.14], bak: [.2, .93, .8], fov: 58,
  sim: { m: [.356, .915, .36], n: [0, .42, -.907], r: .21, on: .12, arka: .14 },
  ibre: [{ m: [.416, .952, .63], n: [0, .2, -.98], r: .034, on: .02, arka: .02, ag: /etk_gauges/, ac: v => (v.kmh / 165 - 1) * 2.1 }, { m: [.289, .952, .63], n: [0, .2, -.98], r: .034, on: .02, arka: .02, ag: /etk_gauges/, ac: v => (v.devir / 4.5 - 1) * 2 }],
  ayna: { dikiz: { ag: /^mirror$/, m: [.0, 1.215, .364], w: .3, h: .12 }, sol: { ag: /^mirror$/, m: [.88, .97, .48], w: .4, h: .3 }, sag: { ag: /^mirror$/, m: [-.88, .97, .48], w: .4, h: .3 } },
};
