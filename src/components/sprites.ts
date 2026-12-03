// Procedural pixel-art sprite library. Every icon is drawn on a 12x12 grid and receives an automatic 1px dark outline (14x14 final).
export const PALETTE: Record<string, string> = {
  k: '#0b0e13', d: '#3a4655', a: '#8a97a6', w: '#e6ebf0', s: '#e6c47a', o: '#b8843a', y: '#f6e29a',
  g: '#9bd65c', G: '#5c9a3c', r: '#ef6f61', R: '#a8453b', b: '#62b9e8', B: '#2c7fb0', n: '#1f3b5c', t: '#2f8f9a', T: '#1b4a53', p: '#b48ede', m: '#e8a1c1',
};

type Grid = string[][];
const N = 12;
const blank = (): Grid => Array.from({ length: N }, () => Array(N).fill('.'));
interface Draw {
  px(x: number, y: number, c: string): void;
  rect(x: number, y: number, w: number, h: number, c: string): void;
  disc(cx: number, cy: number, r: number, c: string): void;
  ring(cx: number, cy: number, r: number, c: string, th?: number): void;
  spans(y: number, xs: [number, number][], c: string): void;
  line(x0: number, y0: number, x1: number, y1: number, c: string, th?: number): void;
  clear(x: number, y: number, w: number, h: number): void;
}
function drawer(g: Grid): Draw {
  const px = (x: number, y: number, c: string) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
  return {
    px,
    rect: (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); },
    disc: (cx, cy, r, c) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(x, y, c); },
    ring: (cx, cy, r, c, th = 1) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = (x - cx) ** 2 + (y - cy) ** 2; if (d <= r * r && d > (r - th) ** 2) px(x, y, c); } },
    spans: (y, xs, c) => { for (const [a, b] of xs) for (let x = a; x <= b; x++) px(x, y, c); },
    line: (x0, y0, x1, y1, c, th = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / (n || 1); const y = y0 + ((y1 - y0) * i) / (n || 1); for (let a = 0; a < th; a++) for (let b = 0; b < th; b++) px(x + a, y + b, c); } },
    clear: (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, '.'); },
  };
}
function outline(g: Grid): string[] {
  const M = N + 2;
  const out = Array.from({ length: M }, () => Array(M).fill('.'));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[y + 1][x + 1] = g[y][x];
  const res = out.map((r) => r.slice());
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    if (out[y][x] !== '.') continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = out[y + dy]?.[x + dx]; if (v && v !== '.') { res[y][x] = 'k'; break; } }
  }
  return res.map((r) => r.join(''));
}
const make = (fn: (d: Draw) => void) => { const g = blank(); fn(drawer(g)); return outline(g); };

export const SPRITES: Record<string, string[]> = {
  globe: make((d) => { d.disc(5.5, 5.5, 5.4, 'b'); d.disc(3.6, 3.8, 2.1, 'G'); d.rect(6, 5, 3, 4, 'G'); d.px(8, 2, 'G'); d.px(9, 3, 'G'); d.px(2, 8, 'G'); d.px(3, 2, 'w'); d.px(2, 3, 'w'); }),
  logo: make((d) => { d.disc(5.5, 5.5, 5.4, 'B'); d.disc(5.5, 5.5, 4.2, 'b'); d.disc(3.8, 4, 1.6, 'G'); d.rect(6, 5, 3, 3, 'G'); d.line(0, 5, 11, 5, 's'); d.line(5, 0, 5, 11, 's'); d.px(5, 5, 'r'); }),
  home: make((d) => { d.spans(1, [[5, 6]], 'r'); d.spans(2, [[4, 7]], 'r'); d.spans(3, [[3, 8]], 'r'); d.spans(4, [[2, 9]], 'r'); d.spans(5, [[1, 10]], 'R'); d.rect(2, 6, 8, 5, 'w'); d.rect(5, 7, 2, 4, 'o'); d.rect(3, 7, 1, 2, 'b'); d.rect(8, 7, 1, 2, 'b'); }),
  play: make((d) => { for (let y = 1; y <= 10; y++) { const w = y <= 5 ? y + 1 : 11 - y + 1; d.rect(3, y, Math.min(w, 7), 1, 'w'); } }),
  calendar: make((d) => { d.rect(1, 2, 10, 9, 'w'); d.rect(1, 2, 10, 3, 'r'); d.rect(3, 0, 1, 3, 'a'); d.rect(8, 0, 1, 3, 'a'); for (const [x, y] of [[3, 6], [5, 6], [7, 6], [3, 8], [5, 8], [8, 8]]) d.px(x, y, 'B'); d.px(8, 8, 'r'); }),
  trophy: make((d) => { d.rect(3, 1, 6, 4, 's'); d.rect(4, 5, 4, 2, 's'); d.rect(1, 1, 2, 1, 'o'); d.rect(1, 2, 1, 2, 'o'); d.rect(2, 4, 1, 1, 'o'); d.rect(9, 1, 2, 1, 'o'); d.rect(10, 2, 1, 2, 'o'); d.rect(9, 4, 1, 1, 'o'); d.rect(5, 7, 2, 2, 'o'); d.rect(3, 9, 6, 2, 's'); d.px(4, 2, 'y'); d.px(4, 3, 'y'); }),
  user: make((d) => { d.disc(5.5, 3.5, 2.6, 'w'); d.px(4, 3, 'k'); d.px(7, 3, 'k'); d.rect(1, 8, 10, 3, 'b'); d.rect(2, 7, 8, 1, 'b'); }),
  gear: make((d) => { d.disc(5.5, 5.5, 3.6, 'a'); d.rect(4, 0, 4, 2, 'a'); d.rect(4, 10, 4, 2, 'a'); d.rect(0, 4, 2, 4, 'a'); d.rect(10, 4, 2, 4, 'a'); d.rect(1, 1, 2, 2, 'a'); d.rect(9, 1, 2, 2, 'a'); d.rect(1, 9, 2, 2, 'a'); d.rect(9, 9, 2, 2, 'a'); d.disc(5.5, 5.5, 1.7, 'd'); d.px(4, 4, 'w'); }),
  link: make((d) => { d.rect(0, 3, 6, 6, 's'); d.clear(1, 4, 4, 4); d.rect(6, 3, 6, 6, 'b'); d.clear(7, 4, 4, 4); d.rect(4, 5, 4, 2, 'w'); }),
  detective: make((d) => { d.disc(4.5, 4.5, 4.2, 'a'); d.disc(4.5, 4.5, 3.1, 'b'); d.px(3, 3, 'w'); d.px(2, 4, 'w'); d.line(7, 7, 11, 11, 'o', 2); }),
  lab: make((d) => { d.rect(4, 0, 4, 3, 'w'); d.rect(3, 0, 6, 1, 'a'); d.spans(3, [[4, 7]], 'w'); d.spans(4, [[3, 8]], 'w'); d.spans(5, [[3, 8]], 'g'); d.spans(6, [[2, 9]], 'g'); d.spans(7, [[2, 9]], 'g'); d.spans(8, [[1, 10]], 'g'); d.spans(9, [[1, 10]], 'G'); d.spans(10, [[1, 10]], 'G'); d.px(5, 7, 'y'); d.px(7, 6, 'y'); }),
  star: make((d) => { d.spans(0, [[5, 6]], 's'); d.spans(1, [[5, 6]], 's'); d.spans(2, [[4, 7]], 's'); d.spans(3, [[0, 11]], 's'); d.spans(4, [[1, 10]], 's'); d.spans(5, [[2, 9]], 's'); d.spans(6, [[3, 8]], 's'); d.spans(7, [[2, 9]], 's'); d.spans(8, [[2, 4], [7, 9]], 's'); d.spans(9, [[1, 3], [8, 10]], 's'); d.px(5, 3, 'y'); d.px(5, 4, 'y'); d.px(6, 3, 'y'); }),
  fire: make((d) => { d.spans(0, [[6, 6]], 'r'); d.spans(1, [[5, 6]], 'r'); d.spans(2, [[5, 7]], 'r'); d.spans(3, [[4, 7]], 'r'); d.spans(4, [[3, 8]], 'r'); d.spans(5, [[3, 9]], 'r'); d.spans(6, [[2, 9]], 'r'); d.spans(7, [[2, 9]], 'r'); d.spans(8, [[2, 9]], 'r'); d.spans(9, [[3, 8]], 'r'); d.spans(10, [[4, 7]], 'r'); d.spans(6, [[5, 6]], 's'); d.spans(7, [[4, 7]], 's'); d.spans(8, [[4, 7]], 's'); d.spans(9, [[5, 6]], 'y'); d.spans(10, [[5, 6]], 'y'); }),
  lock: make((d) => { d.rect(3, 0, 6, 6, 'a'); d.clear(4, 1, 4, 5); d.rect(1, 5, 10, 6, 's'); d.rect(1, 5, 10, 1, 'y'); d.rect(5, 7, 2, 2, 'k'); d.px(5, 9, 'k'); d.px(6, 9, 'k'); }),
  check: make((d) => { d.line(1, 6, 4, 9, 'g', 2); d.line(4, 9, 9, 2, 'g', 2); }),
  cross: make((d) => { d.line(1, 1, 9, 9, 'r', 2); d.line(9, 1, 1, 9, 'r', 2); }),
  bulb: make((d) => { d.disc(5.5, 4.5, 4.2, 'y'); d.rect(4, 8, 4, 2, 'a'); d.rect(5, 10, 2, 1, 'd'); d.px(3, 3, 'w'); d.px(3, 4, 'w'); d.px(4, 6, 'o'); d.px(7, 6, 'o'); d.rect(5, 5, 2, 1, 'o'); }),
  undo: make((d) => { d.rect(3, 2, 7, 2, 'w'); d.rect(8, 2, 2, 6, 'w'); d.rect(3, 6, 7, 2, 'w'); d.spans(1, [[1, 1]], 'w'); d.spans(2, [[0, 2]], 'w'); d.spans(3, [[0, 3]], 'w'); d.spans(4, [[1, 2]], 'w'); d.px(1, 2, 'w'); d.px(1, 3, 'w'); d.px(4, 0, '.'); }),
  clock: make((d) => { d.disc(5.5, 5.5, 5.2, 'w'); d.ring(5.5, 5.5, 5.2, 'a'); d.rect(5, 2, 1, 4, 'k'); d.rect(5, 5, 3, 1, 'r'); d.px(5, 5, 'k'); }),
  flag: make((d) => { d.rect(1, 0, 1, 11, 'a'); d.rect(2, 1, 8, 5, 'r'); d.rect(2, 3, 8, 1, 'w'); d.rect(2, 5, 3, 1, 'R'); }),
  mountain: make((d) => { d.spans(2, [[5, 6]], 'w'); d.spans(3, [[4, 7]], 'w'); d.spans(4, [[3, 8]], 'a'); d.spans(5, [[2, 9]], 'a'); d.spans(6, [[1, 10]], 'a'); d.spans(7, [[0, 11]], 'd'); d.spans(8, [[0, 11]], 'd'); d.spans(9, [[0, 11]], 'd'); d.spans(3, [[5, 6]], 'w'); d.spans(4, [[4, 7]], 'w'); d.spans(5, [[4, 5]], 'w'); }),
  volcano: make((d) => { d.spans(3, [[5, 6]], 'r'); d.spans(4, [[4, 7]], 'o'); d.spans(5, [[3, 8]], 'o'); d.spans(6, [[2, 9]], 'o'); d.spans(7, [[1, 10]], 'R'); d.spans(8, [[1, 10]], 'R'); d.spans(9, [[0, 11]], 'R'); d.spans(10, [[0, 11]], 'R'); d.px(5, 3, 'y'); d.px(6, 2, 'r'); d.px(4, 1, 'a'); d.px(7, 0, 'a'); d.px(8, 1, 'a'); }),
  compass: make((d) => { d.disc(5.5, 5.5, 5.3, 's'); d.disc(5.5, 5.5, 4, 'w'); d.line(5.5, 1.5, 5.5, 5.5, 'r', 2); d.line(5.5, 6, 5.5, 9.5, 'd', 2); d.px(5, 5, 'k'); d.px(6, 5, 'k'); }),
  map: make((d) => { d.rect(0, 2, 12, 8, 'y'); d.rect(4, 2, 1, 8, 's'); d.rect(8, 2, 1, 8, 's'); d.px(2, 6, 'r'); d.px(3, 5, 'r'); d.px(6, 7, 'r'); d.px(7, 6, 'r'); d.px(10, 4, 'R'); d.px(9, 4, 'R'); d.px(10, 5, 'R'); d.px(9, 5, 'R'); }),
  crown: make((d) => { d.spans(2, [[1, 1], [5, 6], [10, 10]], 's'); d.spans(3, [[1, 2], [4, 7], [9, 10]], 's'); d.spans(4, [[1, 10]], 's'); d.spans(5, [[1, 10]], 's'); d.spans(6, [[1, 10]], 's'); d.spans(7, [[1, 10]], 'o'); d.spans(8, [[1, 10]], 'o'); d.px(3, 5, 'r'); d.px(5, 5, 'b'); d.px(6, 5, 'b'); d.px(8, 5, 'r'); d.px(2, 4, 'y'); d.px(4, 4, 'y'); }),
  coin: make((d) => { d.disc(5.5, 5.5, 5.3, 'o'); d.disc(5.5, 5.5, 4.2, 's'); d.rect(5, 3, 2, 6, 'o'); d.px(3, 3, 'y'); d.px(4, 2, 'y'); }),
  heart: make((d) => { d.spans(2, [[1, 4], [7, 10]], 'r'); d.spans(3, [[0, 5], [6, 11]], 'r'); d.spans(4, [[0, 11]], 'r'); d.spans(5, [[0, 11]], 'r'); d.spans(6, [[1, 10]], 'r'); d.spans(7, [[2, 9]], 'r'); d.spans(8, [[3, 8]], 'r'); d.spans(9, [[4, 7]], 'r'); d.spans(10, [[5, 6]], 'r'); d.px(2, 3, 'w'); d.px(1, 4, 'w'); }),
  sound: make((d) => { d.rect(1, 4, 3, 4, 'w'); d.spans(3, [[4, 5]], 'w'); d.spans(4, [[4, 6]], 'w'); d.spans(7, [[4, 6]], 'w'); d.spans(8, [[4, 5]], 'w'); d.rect(5, 4, 2, 4, 'w'); d.rect(8, 3, 1, 6, 'b'); d.rect(10, 1, 1, 10, 'b'); }),
  mute: make((d) => { d.rect(1, 4, 3, 4, 'w'); d.rect(4, 3, 2, 6, 'w'); d.rect(6, 2, 1, 8, 'w'); d.line(8, 3, 11, 8, 'r', 1); d.line(11, 3, 8, 8, 'r', 1); }),
  arrow: make((d) => { d.rect(0, 5, 8, 2, 'w'); d.spans(2, [[7, 7]], 'w'); d.spans(3, [[7, 8]], 'w'); d.spans(4, [[7, 9]], 'w'); d.spans(5, [[8, 10]], 'w'); d.spans(6, [[8, 10]], 'w'); d.spans(7, [[7, 9]], 'w'); d.spans(8, [[7, 8]], 'w'); d.spans(9, [[7, 7]], 'w'); }),
  share: make((d) => { d.line(3, 6, 8, 3, 'a'); d.line(3, 6, 8, 9, 'a'); d.disc(2.5, 6, 2, 'w'); d.disc(9, 2.5, 2, 'b'); d.disc(9, 9.5, 2, 'g'); }),
  wheel: make((d) => { d.ring(5.5, 5.5, 5.2, 'o', 2); d.line(5.5, 0, 5.5, 11, 'o'); d.line(0, 5.5, 11, 5.5, 'o'); d.line(1.5, 1.5, 9.5, 9.5, 'o'); d.line(9.5, 1.5, 1.5, 9.5, 'o'); d.disc(5.5, 5.5, 1.8, 's'); }),
  book: make((d) => { d.rect(1, 1, 10, 10, 'B'); d.rect(2, 1, 9, 9, 'n'); d.rect(3, 3, 6, 1, 'w'); d.rect(3, 5, 5, 1, 'a'); d.rect(3, 7, 4, 1, 'a'); d.rect(1, 10, 10, 1, 'w'); }),
  medal: make((d) => { d.rect(3, 0, 2, 4, 'r'); d.rect(7, 0, 2, 4, 'b'); d.disc(5.5, 7, 3.8, 's'); d.disc(5.5, 7, 2.4, 'y'); d.px(5, 6, 'o'); d.px(6, 6, 'o'); }),
  backpack: make((d) => { d.rect(4, 0, 4, 2, 'd'); d.rect(2, 2, 8, 9, 'o'); d.rect(2, 2, 8, 3, 'R'); d.rect(4, 7, 4, 3, 's'); d.rect(5, 5, 2, 1, 'y'); d.px(1, 6, 'd'); d.px(10, 6, 'd'); }),
  boots: make((d) => { d.rect(1, 1, 4, 7, 'o'); d.rect(1, 8, 6, 3, 'R'); d.rect(7, 4, 4, 4, 'o'); d.rect(7, 8, 5, 3, 'R'); d.px(2, 2, 'y'); d.px(8, 5, 'y'); }),
  atlas: make((d) => { d.disc(5.5, 6.5, 4.4, 'b'); d.disc(4, 5.5, 1.8, 'G'); d.rect(6, 7, 3, 2, 'G'); d.rect(3, 0, 6, 2, 's'); d.px(5, 0, 'y'); d.rect(1, 9, 10, 2, 'o'); }),
  legend: make((d) => { d.disc(5.5, 6.5, 4.2, 'B'); d.disc(5.5, 6.5, 3.2, 'b'); d.rect(5, 0, 2, 2, 'y'); d.spans(2, [[4, 7]], 's'); d.spans(1, [[3, 8]], 'y'); d.px(3, 6, 'G'); d.rect(6, 7, 2, 2, 'G'); d.px(0, 2, 's'); d.px(11, 2, 's'); d.px(0, 9, 's'); d.px(11, 9, 's'); }),
  ultimate: make((d) => { d.spans(1, [[5, 6]], 'w'); d.spans(2, [[4, 7]], 'b'); d.spans(3, [[3, 8]], 'b'); d.spans(4, [[2, 9]], 'b'); d.spans(5, [[1, 10]], 'b'); d.spans(6, [[1, 10]], 'B'); d.spans(7, [[2, 9]], 'B'); d.spans(8, [[3, 8]], 'B'); d.spans(9, [[4, 7]], 'B'); d.spans(10, [[5, 6]], 'B'); d.px(4, 3, 'w'); d.px(3, 4, 'w'); d.px(5, 6, 'y'); d.px(6, 6, 'y'); }),
  bolt: make((d) => { d.spans(0, [[6, 9]], 'y'); d.spans(1, [[5, 8]], 'y'); d.spans(2, [[4, 7]], 'y'); d.spans(3, [[3, 6]], 'y'); d.spans(4, [[2, 9]], 'y'); d.spans(5, [[5, 8]], 'y'); d.spans(6, [[4, 7]], 'y'); d.spans(7, [[4, 6]], 'y'); d.spans(8, [[3, 5]], 'y'); d.spans(9, [[3, 4]], 'y'); d.spans(10, [[2, 3]], 'y'); }),
  sun: make((d) => { d.disc(5.5, 5.5, 3.2, 'y'); for (const [x, y] of [[5, 0], [5, 11], [0, 5], [11, 5], [2, 2], [9, 2], [2, 9], [9, 9]]) d.rect(x, y, 2, 1, 's'); d.px(5, 4, 'w'); }),
  plane: make((d) => { d.spans(1, [[7, 8]], 'w'); d.spans(2, [[6, 8]], 'w'); d.spans(3, [[5, 8]], 'w'); d.spans(4, [[0, 9]], 'w'); d.spans(5, [[1, 11]], 'w'); d.spans(6, [[0, 9]], 'w'); d.spans(7, [[5, 8]], 'w'); d.spans(8, [[6, 8]], 'w'); d.spans(9, [[7, 8]], 'w'); d.px(10, 5, 'b'); }),
  eye: make((d) => { d.spans(3, [[3, 8]], 'w'); d.spans(4, [[1, 10]], 'w'); d.spans(5, [[0, 11]], 'w'); d.spans(6, [[0, 11]], 'w'); d.spans(7, [[1, 10]], 'w'); d.spans(8, [[3, 8]], 'w'); d.disc(5.5, 5.5, 2.2, 'B'); d.px(5, 5, 'k'); d.px(6, 5, 'k'); }),
  skull: make((d) => { d.disc(5.5, 4.5, 4.6, 'w'); d.rect(3, 8, 6, 3, 'w'); d.rect(2, 3, 3, 3, 'k'); d.rect(7, 3, 3, 3, 'k'); d.rect(5, 6, 2, 1, 'k'); d.px(4, 9, 'k'); d.px(7, 9, 'k'); }),
  sat: make((d) => { d.rect(4, 4, 4, 4, 'a'); d.rect(0, 5, 4, 2, 'b'); d.rect(8, 5, 4, 2, 'b'); d.px(5, 5, 'w'); d.px(6, 2, 'a'); d.px(5, 3, 'a'); }),
  pin: make((d) => { d.disc(5.5, 4, 3.8, 'r'); d.spans(7, [[4, 7]], 'r'); d.spans(8, [[5, 6]], 'r'); d.spans(9, [[5, 6]], 'r'); d.px(5, 4, 'w'); d.px(6, 4, 'w'); d.px(5, 3, 'w'); }),
  menu: make((d) => { d.rect(1, 1, 10, 2, 'w'); d.rect(1, 5, 10, 2, 'w'); d.rect(1, 9, 10, 2, 'w'); }),
  close: make((d) => { d.line(1, 1, 10, 10, 'w', 2); d.line(10, 1, 1, 10, 'w', 2); }),
  swords: make((d) => { d.line(1, 1, 9, 9, 'a', 2); d.line(10, 1, 2, 9, 'a', 2); d.rect(0, 9, 3, 2, 'o'); d.rect(9, 9, 3, 2, 'o'); }),
  leaf: make((d) => { d.disc(5.5, 5.5, 4.5, 'g'); d.line(2, 9, 9, 2, 'G'); d.px(8, 3, 'w'); }),
  snow: make((d) => { d.line(5.5, 0, 5.5, 11, 'w'); d.line(0, 5.5, 11, 5.5, 'w'); d.line(1.5, 1.5, 9.5, 9.5, 'b'); d.line(9.5, 1.5, 1.5, 9.5, 'b'); d.disc(5.5, 5.5, 1.4, 'w'); }),
  question: make((d) => { d.rect(3, 1, 6, 2, 's'); d.rect(8, 3, 2, 3, 's'); d.rect(5, 5, 3, 2, 's'); d.rect(5, 7, 2, 2, 's'); d.rect(5, 10, 2, 1, 's'); }),
};

export const ICON_NAMES = Object.keys(SPRITES);
