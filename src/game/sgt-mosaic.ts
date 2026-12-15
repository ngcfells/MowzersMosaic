/**
 * A faithful port of the Mosaic game in Simon Tatham's Portable Puzzle
 * Collection, the game inside the Android "Mosaic" app T. Fells plays.
 *
 * The C sources are mosaic.c and random.c (SHA-1 seeded generator), with the
 * shuffle helper from misc.c. A seed text such as "618184324877093" makes the
 * same board here as it does in the app, so a board can be replayed from the
 * seed the app shows.
 *
 * Working rules, kept exactly as the C code has them:
 *  - the picture is one random bit per square,
 *  - a clue counts the filled squares in its 3x3 area, itself included,
 *  - the maker keeps only boards its own counter can finish,
 *  - "aggressive" hides every clue that did no work, then tries to hide the
 *    rest one at a time while the board still finishes.
 */

const MARKED = 1;
const BLANK = 2;

/** SHA-1 of a byte string, as 20 bytes. */
function sha1(data: Uint8Array): Uint8Array {
  const bitLength = data.length * 8;
  const padded = new Uint8Array((((data.length + 8) >> 6) + 1) * 64);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLength >>> 0, false);
  view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000), false);
  const w = new Array<number>(80).fill(0);
  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;
  const rol = (value: number, bits: number) => ((value << bits) | (value >>> (32 - bits))) >>> 0;

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 80; i += 1) {
      w[i] = rol((w[i - 3]! ^ w[i - 8]! ^ w[i - 14]! ^ w[i - 16]!) >>> 0, 1);
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let i = 0; i < 80; i += 1) {
      let f: number;
      let k: number;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const temp = (rol(a, 5) + (f >>> 0) + e + k + (w[i] ?? 0)) >>> 0;
      e = d;
      d = c;
      c = rol(b, 30);
      b = a;
      a = temp >>> 0;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  const out = new Uint8Array(20);
  const outView = new DataView(out.buffer);
  [h0, h1, h2, h3, h4].forEach((value, index) => outView.setUint32(index * 4, value, false));
  return out;
}

/**
 * The generator from random.c: a 40 byte seed buffer that climbs like a
 * little-endian counter, hashed into 20 bytes of output.
 */
export class SgtRandom {
  private readonly seedbuf = new Uint8Array(40);
  private readonly databuf = new Uint8Array(20);
  private pos = 0;

  constructor(seedText: string) {
    const bytes = new TextEncoder().encode(seedText);
    this.seedbuf.set(sha1(bytes), 0);
    this.seedbuf.set(sha1(this.seedbuf.subarray(0, 20)), 20);
    this.databuf.set(sha1(this.seedbuf), 0);
  }

  /** The next `bits` bits, as random_bits does. */
  bits(count: number): number {
    let ret = 0;
    for (let n = 0; n < count; n += 8) {
      if (this.pos >= 20) {
        for (let i = 0; i < 20; i += 1) {
          const byte = this.seedbuf[i] ?? 0;
          if (byte !== 0xff) {
            this.seedbuf[i] = byte + 1;
            break;
          }
          this.seedbuf[i] = 0;
        }
        this.databuf.set(sha1(this.seedbuf), 0);
        this.pos = 0;
      }
      ret = ((ret << 8) | (this.databuf[this.pos++] ?? 0)) >>> 0;
    }
    return (ret & ((1 << (count - 1)) * 2 - 1)) >>> 0;
  }

  /** A number below `limit`, with the same bias removal as random_upto. */
  upto(limit: number): number {
    let bits = 0;
    while (limit >>> bits !== 0) bits += 1;
    bits += 3;
    const max = 1 << bits;
    const divisor = Math.floor(max / limit);
    const cap = limit * divisor;
    let data: number;
    do {
      data = this.bits(bits);
    } while (data >= cap);
    return Math.floor(data / divisor);
  }

  /** shuffle() from misc.c. */
  shuffle(items: number[]): void {
    for (let i = items.length - 1; i >= 1; i -= 1) {
      const j = this.upto(i + 1);
      if (j === i) continue;
      const swap = items[i] ?? 0;
      items[i] = items[j] ?? 0;
      items[j] = swap;
    }
  }
}

export interface MosaicParams {
  width: number;
  height: number;
  /** Hide every clue that can be hidden. Her app has this ticked by default. */
  aggressive: boolean;
}

export interface DescCell {
  clue: number;
  shown: boolean;
  value: number;
  full: boolean;
  empty: boolean;
}

interface SolCell {
  cell: number;
  solved: boolean;
  needed: boolean;
}

export interface MosaicBoard {
  params: MosaicParams;
  /** The clue numbers, -1 where a cell has no clue. */
  clues: number[];
  /** The picture: 1 is a filled square. */
  image: number[];
  desc: string;
}

function blank(args: MosaicParams): DescCell[] {
  return new Array<DescCell>(args.width * args.height).fill({
    clue: -1,
    shown: false,
    value: 0,
    full: false,
    empty: false,
  });
}

function pixel(image: number[], width: number, height: number, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= width || y >= height) return 0;
  return image[y * width + x] ?? 0;
}

/** populate_cell from mosaic.c. */
function populateCell(
  params: MosaicParams,
  image: number[],
  x: number,
  y: number,
  edge: boolean,
): DescCell {
  let clue = 0;
  const xEdge = x === 0 || x === params.width - 1;
  const yEdge = y === 0 || y === params.height - 1;
  if (edge) {
    if (x > 0) {
      clue += pixel(image, params.width, params.height, x - 1, y);
      if (y > 0) clue += pixel(image, params.width, params.height, x - 1, y - 1);
      if (y < params.height - 1) clue += pixel(image, params.width, params.height, x - 1, y + 1);
    }
    if (y > 0) clue += pixel(image, params.width, params.height, x, y - 1);
    if (x < params.width - 1) {
      clue += pixel(image, params.width, params.height, x + 1, y);
      if (y > 0) clue += pixel(image, params.width, params.height, x + 1, y - 1);
      if (y < params.height - 1) clue += pixel(image, params.width, params.height, x + 1, y + 1);
    }
    if (y < params.height - 1) clue += pixel(image, params.width, params.height, x, y + 1);
  } else {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        clue += pixel(image, params.width, params.height, x + dx, y + dy);
      }
    }
  }
  const value = pixel(image, params.width, params.height, x, y);
  clue += value;
  const empty = clue === 0;
  const full =
    clue === 9 ||
    (edge && ((xEdge && yEdge && clue === 4) || ((xEdge || yEdge) && clue === 6)));
  return { clue, shown: true, value, full, empty };
}

function countAround(
  params: MosaicParams,
  sol: SolCell[],
  x: number,
  y: number,
): { marked: number; blank: number; total: number } {
  let marked = 0;
  let blank = 0;
  let total = 0;
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= params.width || ny >= params.height) continue;
      total += 1;
      const cell = sol[ny * params.width + nx]?.cell ?? 0;
      if ((cell & BLANK) !== 0) blank += 1;
      else if ((cell & MARKED) !== 0) marked += 1;
    }
  }
  return { marked, blank, total };
}

function markAround(
  params: MosaicParams,
  sol: SolCell[],
  x: number,
  y: number,
  mark: number,
): void {
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= params.width || ny >= params.height) continue;
      const cell = sol[ny * params.width + nx];
      if (cell && cell.cell === 0) cell.cell = mark;
    }
  }
}

function solveCell(
  params: MosaicParams,
  desc: DescCell[],
  sol: SolCell[],
  x: number,
  y: number,
): number {
  const index = y * params.width + x;
  const current = desc[index];
  const target = sol[index];
  if (!current || !target) return 0;
  if (target.solved) return 0;
  const { marked, blank, total } = countAround(params, sol, x, y);

  if (current.full && current.shown) {
    target.solved = true;
    if (marked + blank < total) target.needed = true;
    markAround(params, sol, x, y, MARKED);
    return 1;
  }
  if (current.empty && current.shown) {
    target.solved = true;
    if (marked + blank < total) target.needed = true;
    markAround(params, sol, x, y, BLANK);
    return 1;
  }
  if (current.shown) {
    if (marked === current.clue) {
      target.solved = true;
      if (total !== marked + blank) target.needed = true;
      markAround(params, sol, x, y, BLANK);
    } else if (current.clue === total - blank) {
      target.solved = true;
      if (total !== marked + blank) target.needed = true;
      markAround(params, sol, x, y, MARKED);
    } else if (total === marked + blank) {
      return -1;
    } else {
      return 0;
    }
    return 1;
  }
  if (total === marked + blank) {
    target.solved = true;
    return 1;
  }
  return 0;
}

interface SolveResult {
  solved: boolean;
  sol: SolCell[];
}

/** solve_check from mosaic.c. Pass a random state only where the C code does. */
function solveCheck(
  params: MosaicParams,
  desc: DescCell[],
  rs: SgtRandom | null,
): SolveResult {
  const size = params.width * params.height;
  const sol: SolCell[] = Array.from({ length: size }, () => ({
    cell: 0,
    solved: false,
    needed: false,
  }));
  const order: number[] = [];
  for (let y = 0; y < params.height; y += 1) {
    for (let x = 0; x < params.width; x += 1) {
      if (desc[y * params.width + x]?.shown) order.unshift(y * params.width + x);
    }
  }
  if (rs) rs.shuffle(order);

  let solvedCount = 0;
  let madeProgress = true;
  let error = false;
  while (solvedCount < order.length && madeProgress && !error) {
    madeProgress = false;
    for (const index of order) {
      const x = index % params.width;
      const y = Math.floor(index / params.width);
      const result = solveCell(params, desc, sol, x, y);
      if (result < 0) {
        error = true;
        break;
      }
      if (result > 0) {
        solvedCount += 1;
        madeProgress = true;
      }
    }
  }

  let filled = 0;
  if (madeProgress) {
    for (const cell of sol) {
      if ((cell.cell & (MARKED | BLANK)) > 0) filled += 1;
    }
  }
  return { solved: filled === size, sol };
}

/** start_point_check from mosaic.c, including its limited range. */
function startPointCheck(desc: DescCell[], size: number): boolean {
  for (let index = 0; index < size; index += 1) {
    const cell = desc[index];
    if (cell && (cell.empty || cell.full)) return true;
  }
  return false;
}

/** hide_clues from mosaic.c. */
function hideClues(params: MosaicParams, desc: DescCell[], rs: SgtRandom): void {
  const { sol } = solveCheck(params, desc, rs);
  const needed: number[] = [];
  for (let y = 0; y < params.height; y += 1) {
    for (let x = 0; x < params.width; x += 1) {
      const index = y * params.width + x;
      const cell = desc[index];
      const solved = sol[index];
      if (!cell || !solved) continue;
      if (solved.needed && params.aggressive) {
        needed.unshift(index);
      } else if (!solved.needed) {
        cell.shown = false;
      }
    }
  }
  if (!params.aggressive) return;
  rs.shuffle(needed);
  for (const index of needed) {
    const cell = desc[index];
    if (!cell) continue;
    cell.shown = false;
    if (!solveCheck(params, desc, null).solved) cell.shown = true;
  }
}

/** The compressed game description her app shows, from mosaic.c. */
export function encodeDesc(params: MosaicParams, desc: DescCell[]): string {
  let out = '';
  let spaces = 0; // 0 means none; 1 to 26 is 'a' to 'z'
  for (let index = 0; index < params.width * params.height; index += 1) {
    const cell = desc[index];
    if (cell?.shown) {
      if (spaces >= 1) {
        out += String.fromCharCode(96 + spaces);
        spaces = 0;
      }
      out += String(cell.clue);
    } else if (spaces <= 25) {
      spaces += 1;
    } else {
      out += String.fromCharCode(96 + spaces);
      spaces = 0;
    }
  }
  if (spaces >= 1) out += String.fromCharCode(96 + spaces);
  return out;
}

/** Read a compressed game description back into clue numbers. */
export function decodeDesc(width: number, height: number, desc: string): number[] {
  const clues: number[] = [];
  for (const char of desc) {
    if (char >= '0' && char <= '9') {
      clues.push(Number(char));
    } else if (char >= 'a' && char <= 'z') {
      const run = char.charCodeAt(0) - 96;
      for (let i = 0; i < run; i += 1) clues.push(-1);
    } else {
      clues.push(-1);
    }
  }
  if (clues.length !== width * height) {
    throw new Error(`Game ID has ${clues.length} cells, expected ${width * height}`);
  }
  return clues;
}

/**
 * Make one board, exactly as new_game_desc does. The picture and the clue
 * layout come back, and the description is the app's Game ID.
 */
export function makeMosaicBoard(params: MosaicParams, seedText: string): MosaicBoard {
  const rs = new SgtRandom(seedText);
  const size = params.width * params.height;
  for (;;) {
    const image: number[] = [];
    for (let index = 0; index < size; index += 1) image.push(rs.bits(1));
    const desc = blank(params);
    for (let y = 0; y < params.height; y += 1) {
      for (let x = 0; x < params.width; x += 1) {
        const edge = x * y === 0 || y === params.height - 1 || x === params.width - 1;
        desc[y * params.width + x] = populateCell(params, image, x, y, edge);
      }
    }
    if (!startPointCheck(desc, (params.height - 1) * (params.width - 1))) continue;
    if (!solveCheck(params, desc, rs).solved) continue;
    hideClues(params, desc, rs);
    return {
      params,
      clues: desc.map((cell) => (cell.shown ? cell.clue : -1)),
      image,
      desc: encodeDesc(params, desc),
    };
  }
}

/** A fresh 15 digit seed, made the way the midend makes one. */
export function makeSeed(random: () => number): string {
  let seed = String(1 + Math.floor(random() * 9));
  for (let i = 1; i < 15; i += 1) seed += String(Math.floor(random() * 10));
  return seed;
}
