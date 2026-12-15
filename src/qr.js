(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.APIARY_QR = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  // Compact pure-JS QR Code Generator (Byte mode, Error Correction M, Versions 1-10)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function polyMul(p, q) {
    const res = new Uint8Array(p.length + q.length - 1);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) {
        res[i + j] ^= gfMul(p[i], q[j]);
      }
    }
    return res;
  }

  function rsGenerator(deg) {
    let g = new Uint8Array([1]);
    for (let i = 0; i < deg; i++) {
      g = polyMul(g, new Uint8Array([1, EXP[i]]));
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const msg = new Uint8Array(data.length + ecLen);
    msg.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = msg[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return msg.slice(data.length);
  }

  // Version specs for EC Level M: [totalCodewords, ecPerBlock, blocksGroup1, dataPerBlockG1, blocksGroup2, dataPerBlockG2]
  const VERSIONS_M = [
    null,
    [26, 10, 1, 16, 0, 0],     // V1: 21x21, max 14 bytes
    [44, 16, 1, 28, 0, 0],     // V2: 25x25, max 26 bytes
    [70, 26, 1, 44, 0, 0],     // V3: 29x29, max 42 bytes
    [100, 18, 2, 32, 0, 0],    // V4: 33x33, max 62 bytes
    [134, 24, 2, 43, 0, 0],    // V5: 37x37, max 84 bytes
    [172, 16, 4, 27, 0, 0],    // V6: 41x41, max 106 bytes
    [196, 18, 4, 31, 0, 0],    // V7: 45x45, max 122 bytes
    [242, 22, 2, 38, 2, 39],   // V8: 49x49, max 152 bytes
    [292, 22, 3, 36, 2, 37],   // V9: 53x53, max 180 bytes
    [346, 26, 4, 43, 1, 44]    // V10: 57x57, max 213 bytes
  ];

  const ALIGN_POS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
  ];

  function utf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = ((c - 0xd800) << 10) + (c2 - 0xdc00) + 0x10000;
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const spec = VERSIONS_M[v];
      const dataCap = spec[2] * spec[3] + spec[4] * spec[5];
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      if (headerBits + byteLen * 8 <= dataCap * 8) return v;
    }
    return 10;
  }

  function buildCodewords(bytes, version) {
    const spec = VERSIONS_M[version];
    const dataCap = spec[2] * spec[3] + spec[4] * spec[5];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = dataCap * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (codewords.length < dataCap) {
      codewords.push(pads[p % 2]);
      p++;
    }

    const ecPerBlock = spec[1];
    const blocks = [];
    const ecs = [];
    let offset = 0;

    for (let i = 0; i < spec[2]; i++) {
      const slice = new Uint8Array(codewords.slice(offset, offset + spec[3]));
      blocks.push(slice);
      ecs.push(rsEncode(slice, ecPerBlock));
      offset += spec[3];
    }
    for (let i = 0; i < spec[4]; i++) {
      const slice = new Uint8Array(codewords.slice(offset, offset + spec[5]));
      blocks.push(slice);
      ecs.push(rsEncode(slice, ecPerBlock));
      offset += spec[5];
    }

    const finalBytes = [];
    const maxDataLen = Math.max(spec[3], spec[5]);
    for (let i = 0; i < maxDataLen; i++) {
      for (const bl of blocks) {
        if (i < bl.length) finalBytes.push(bl[i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const ec of ecs) finalBytes.push(ec[i]);
    }
    return finalBytes;
  }

  function createMatrix(version) {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    const setFixed = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        grid[r][c] = val ? 1 : 0;
        fixed[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const isBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          const isOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFixed(r, c, !isBorder && (isOuter || isInner));
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFixed(6, i, i % 2 === 0);
      setFixed(i, 6, i % 2 === 0);
    }

    // Dark module
    setFixed(size - 8, 8, 1);

    // Alignment patterns
    const pos = ALIGN_POS[version] || [];
    for (const r of pos) {
      for (const c of pos) {
        if (fixed[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFixed(r + dr, c + dc, on);
          }
        }
      }
    }

    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (!fixed[8][i]) fixed[8][i] = 1;
      if (!fixed[i][8]) fixed[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      if (!fixed[8][size - 1 - i]) fixed[8][size - 1 - i] = 1;
      if (!fixed[size - 1 - i][8]) fixed[size - 1 - i][8] = 1;
    }

    // Reserve version info for V7+
    if (version >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          fixed[i][size - 11 + j] = 1;
          fixed[size - 11 + j][i] = 1;
        }
      }
    }

    return { size, grid, fixed };
  }

  function placeData(matrix, bytes) {
    const { size, grid, fixed } = matrix;
    let bitIdx = 0;
    const totalBits = bytes.length * 8;
    let up = true;

    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = up ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!fixed[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (bytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            grid[r][c] = bit;
          }
        }
      }
      up = !up;
    }
  }

  function applyMaskAndFormat(matrix, version, maskIdx) {
    const { size, grid, fixed } = matrix;
    const masked = grid.map((row) => Int8Array.from(row));
    const maskFn = (r, c) => {
      switch (maskIdx) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      }
    };

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!fixed[r][c] && maskFn(r, c)) masked[r][c] ^= 1;
      }
    }

    // Format info for EC M (00) + 3-bit mask -> BCH(15,5) + mask 0x5412
    const data5 = (0b00 << 3) | maskIdx;
    let rem = data5 << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    const fmt = ((data5 << 10) | rem) ^ 0x5412;

    for (let i = 0; i <= 5; i++) masked[8][i] = (fmt >> (14 - i)) & 1;
    masked[8][7] = (fmt >> 8) & 1;
    masked[8][8] = (fmt >> 7) & 1;
    masked[7][8] = (fmt >> 6) & 1;
    for (let i = 9; i <= 14; i++) masked[14 - i][8] = (fmt >> (14 - i)) & 1;

    for (let i = 0; i <= 7; i++) masked[8][size - 1 - i] = (fmt >> i) & 1;
    for (let i = 0; i <= 6; i++) masked[size - 1 - i][8] = (fmt >> (14 - i)) & 1;

    if (version >= 7) {
      let vrem = version << 12;
      for (let i = 17; i >= 12; i--) {
        if ((vrem >> i) & 1) vrem ^= 0x1f25 << (i - 12);
      }
      const vbits = (version << 12) | vrem;
      for (let i = 0; i < 18; i++) {
        const b = (vbits >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        masked[r][c] = b;
        masked[c][r] = b;
      }
    }
    return masked;
  }

  function penaltyScore(grid, size) {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  }

  function generateMatrix(text) {
    const bytes = utf8Bytes(String(text || ''));
    const version = pickVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    const base = createMatrix(version);
    placeData(base, codewords);

    let bestGrid = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const candidate = applyMaskAndFormat(base, version, m);
      const sc = penaltyScore(candidate, base.size);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = candidate;
      }
    }
    return { size: base.size, grid: bestGrid };
  }

  function toSvg(text, opts = {}) {
    const sizePx = opts.size || 180;
    const fg = opts.fg || '#1c140d';
    const bg = opts.bg || '#ffffff';
    const margin = opts.margin != null ? opts.margin : 2;
    const { size, grid } = generateMatrix(text);
    const total = size + margin * 2;
    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === 1) {
          rects += `<rect x="${c + margin}" y="${r + margin}" width="1" height="1"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><g fill="${fg}">${rects}</g></svg>`;
  }

  return { generateMatrix, toSvg };
});
