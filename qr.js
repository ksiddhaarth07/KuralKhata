const QRGenerator = (() => {
  // QR Byte-mode encoder (Versions 1..8, EC Level L) with Reed-Solomon GF(256)
  const VERSIONS = [
    null,
    { size: 21, total: 26, ec: 7, blocks: [19] },
    { size: 25, total: 44, ec: 10, blocks: [34] },
    { size: 29, total: 70, ec: 15, blocks: [55] },
    { size: 33, total: 100, ec: 20, blocks: [80] },
    { size: 37, total: 134, ec: 26, blocks: [108] },
    { size: 41, total: 172, ec: 18, blocks: [68, 68] },
    { size: 45, total: 196, ec: 20, blocks: [78, 78] },
    { size: 49, total: 242, ec: 24, blocks: [97, 97] }
  ];

  const ALIGN_POS = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42]
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) {
      EXP[i] = EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsCompute(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const rem = new Uint8Array(data.length + ecCount);
    rem.set(data);
    for (let i = 0; i < data.length; i += 1) {
      const coef = rem[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j += 1) {
          rem[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return rem.slice(data.length);
  }

  function encodeData(text) {
    const bytes = new TextEncoder().encode(text);
    let version = -1;
    for (let v = 1; v < VERSIONS.length; v += 1) {
      const cap = VERSIONS[v].blocks.reduce((a, b) => a + b, 0);
      if (bytes.length + 2 <= cap) {
        version = v;
        break;
      }
    }
    if (version === -1) return null;

    const spec = VERSIONS[version];
    const totalDataBytes = spec.blocks.reduce((a, b) => a + b, 0);
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i -= 1) {
        bits.push((val >> i) & 1);
      }
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = totalDataBytes * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx += 1;
    }

    const dataBytes = new Uint8Array(totalDataBytes);
    for (let i = 0; i < totalDataBytes; i += 1) {
      let byteVal = 0;
      for (let b = 0; b < 8; b += 1) {
        byteVal = (byteVal << 1) | bits[i * 8 + b];
      }
      dataBytes[i] = byteVal;
    }

    // Split into blocks & compute EC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const blockLen of spec.blocks) {
      const slice = dataBytes.slice(offset, offset + blockLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsCompute(slice, spec.ec));
      offset += blockLen;
    }

    const codewords = [];
    const maxDataLen = Math.max(...spec.blocks);
    for (let i = 0; i < maxDataLen; i += 1) {
      for (const blk of dataBlocks) {
        if (i < blk.length) codewords.push(blk[i]);
      }
    }
    for (let i = 0; i < spec.ec; i += 1) {
      for (const ecBlk of ecBlocks) {
        codewords.push(ecBlk[i]);
      }
    }

    return { version, size: spec.size, codewords };
  }

  function buildMatrix(encoded) {
    const { version, size, codewords } = encoded;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    const setFixed = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        grid[r][c] = val;
        fixed[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r += 1) {
        for (let c = -1; c <= 7; c += 1) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setFixed(rr, cc, inBox && (onBorder || inCenter) ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i += 1) {
      setFixed(6, i, i % 2 === 0 ? 1 : 0);
      setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Alignment patterns
    const aligns = ALIGN_POS[version];
    for (const r0 of aligns) {
      for (const c0 of aligns) {
        if (fixed[r0][c0]) continue;
        for (let r = -2; r <= 2; r += 1) {
          for (let c = -2; c <= 2; c += 1) {
            const onEdge = Math.abs(r) === 2 || Math.abs(c) === 2;
            const center = r === 0 && c === 0;
            setFixed(r0 + r, c0 + c, onEdge || center ? 1 : 0);
          }
        }
      }
    }

    // Dark module & reserve format info
    setFixed(size - 8, 8, 1);
    for (let i = 0; i < 9; i += 1) {
      if (!fixed[8][i]) setFixed(8, i, 0);
      if (!fixed[i][8]) setFixed(i, 8, 0);
    }
    for (let i = 0; i < 8; i += 1) {
      if (!fixed[8][size - 1 - i]) setFixed(8, size - 1 - i, 0);
      if (!fixed[size - 1 - i][8]) setFixed(size - 1 - i, 8, 0);
    }

    // Place data bits (zig-zag) with mask 0 ((r + c) % 2 === 0)
    const allBits = [];
    for (const cw of codewords) {
      for (let b = 7; b >= 0; b -= 1) {
        allBits.push((cw >> b) & 1);
      }
    }

    let bitIdx = 0;
    let dir = -1;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col -= 1;
      for (let step = 0; step < size; step += 1) {
        const row = dir === -1 ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx += 1) {
          const c = col - dx;
          if (!fixed[row][c]) {
            const bit = bitIdx < allBits.length ? allBits[bitIdx] : 0;
            bitIdx += 1;
            const masked = (row + c) % 2 === 0 ? bit ^ 1 : bit;
            grid[row][c] = masked;
          }
        }
      }
      dir = -dir;
    }

    // Format info for EC Level L (01) + Mask 0 (000) -> 0b111011111000100
    const fmt = 0b111011111000100;
    const fmtBits = [];
    for (let i = 14; i >= 0; i -= 1) fmtBits.push((fmt >> i) & 1);

    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const coords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
      [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
      [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];

    for (let i = 0; i < 15; i += 1) {
      grid[coords1[i][0]][coords1[i][1]] = fmtBits[i];
      grid[coords2[i][0]][coords2[i][1]] = fmtBits[i];
    }

    return grid;
  }

  function drawToCanvas(canvas, text, pxSize = 180) {
    if (!canvas) return false;
    const encoded = encodeData(text);
    if (!encoded) return false;

    const matrix = buildMatrix(encoded);
    const modules = matrix.length;
    const quiet = 2;
    const totalModules = modules + quiet * 2;
    const scale = Math.max(2, Math.floor(pxSize / totalModules));
    const finalSize = totalModules * scale;

    canvas.width = finalSize;
    canvas.height = finalSize;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, finalSize, finalSize);
    ctx.fillStyle = '#111111';

    for (let r = 0; r < modules; r += 1) {
      for (let c = 0; c < modules; c += 1) {
        if (matrix[r][c] === 1) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return true;
  }

  return { drawToCanvas };
})();
