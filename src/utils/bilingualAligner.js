/**
 * Smart Bilingual Block Aligner
 * Aligns English & Hindi DOCX blocks so Questions, Solutions, Topics, Formulas, and Images
 * stay strictly side-by-side without drifting when one file has extra lines/subtitles.
 */

function extractMathSignature(text = '') {
  // Extract numbers, variables, and operators to match equations across EN & HI
  return (text.match(/[0-9]+|[a-zA-Z]+|[=+\-×÷√⇒∴]/g) || [])
    .filter((tok) => !['If', 'then', 'find', 'the', 'value', 'of', 'is', 'are', 'and', 'in', 'or', 'Q', 'Sol', 'Ex', 'Now', 'Let', 'Put', 'Given', 'Where', 'with', 'common', 'difference'].includes(tok))
    .join('')
    .toLowerCase();
}

function similarityScore(enBlock, hiBlock) {
  if (!enBlock || !hiBlock) return -1;
  let score = 0;

  // Same semantic type gets strong boost
  if (enBlock.type === hiBlock.type) {
    if (enBlock.type === 'question') score += 8;
    else if (enBlock.type === 'solution') score += 8;
    else if (enBlock.type === 'chapter-title') score += 10;
    else if (enBlock.type === 'topic') score += 5;
    else if (enBlock.type === 'image') score += 6;
    else if (enBlock.type === 'table') score += 6;
    else score += 2;
  }

  // Exact or high math/number overlap
  const sigEn = extractMathSignature(enBlock.plain);
  const sigHi = extractMathSignature(hiBlock.plain);
  if (sigEn.length >= 3 && sigHi.length >= 3) {
    if (sigEn === sigHi) {
      score += 10;
    } else {
      // Character trigram or substring overlap
      const shorter = sigEn.length < sigHi.length ? sigEn : sigHi;
      const longer = sigEn.length < sigHi.length ? sigHi : sigEn;
      if (longer.includes(shorter) && shorter.length >= 4) {
        score += 6;
      } else {
        // Count shared numeric tokens
        const numsEn = new Set((enBlock.plain.match(/\d+/g) || []));
        const numsHi = (hiBlock.plain.match(/\d+/g) || []);
        let sharedNums = 0;
        numsHi.forEach((n) => { if (numsEn.has(n)) sharedNums++; });
        if (sharedNums > 0) score += Math.min(sharedNums * 2, 6);
      }
    }
  }

  // Penalize mismatching strong anchors (e.g., Q paired with Formula)
  if ((enBlock.type === 'question') !== (hiBlock.type === 'question')) score -= 6;
  if ((enBlock.type === 'solution') !== (hiBlock.type === 'solution')) score -= 6;

  return score;
}

export function alignBilingualBlocks(enBlocks = [], hiBlocks = []) {
  const n = enBlocks.length;
  const m = hiBlocks.length;

  if (n === 0 && m === 0) return [];
  if (n === 0) {
    return hiBlocks.map((hi, idx) => ({
      id: `row_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      en: null,
      hi
    }));
  }
  if (m === 0) {
    return enBlocks.map((en, idx) => ({
      id: `row_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      en,
      hi: null
    }));
  }

  // Banded Needleman-Wunsch DP alignment
  const GAP_PENALTY = -1.5;
  const dp = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  const trace = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  // 1 = diag (match), 2 = up (EN gap -> hi only? no: en only), 3 = left (hi only)

  for (let i = 1; i <= n; i++) {
    dp[i][0] = i * GAP_PENALTY;
    trace[i][0] = 2;
  }
  for (let j = 1; j <= m; j++) {
    dp[0][j] = j * GAP_PENALTY;
    trace[0][j] = 3;
  }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const match = dp[i - 1][j - 1] + similarityScore(enBlocks[i - 1], hiBlocks[j - 1]);
      const up = dp[i - 1][j] + GAP_PENALTY;
      const left = dp[i][j - 1] + GAP_PENALTY;

      if (match >= up && match >= left) {
        dp[i][j] = match;
        trace[i][j] = 1;
      } else if (up >= left) {
        dp[i][j] = up;
        trace[i][j] = 2;
      } else {
        dp[i][j] = left;
        trace[i][j] = 3;
      }
    }
  }

  // Backtrack
  const rows = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const move = trace[i][j];
    if (move === 1 && i > 0 && j > 0) {
      rows.push({ en: enBlocks[i - 1], hi: hiBlocks[j - 1] });
      i--;
      j--;
    } else if (move === 2 && i > 0) {
      rows.push({ en: enBlocks[i - 1], hi: null });
      i--;
    } else {
      rows.push({ en: null, hi: hiBlocks[j - 1] });
      j--;
    }
  }

  rows.reverse();
  return rows.map((r, idx) => ({
    id: `row_${idx}_${Math.random().toString(36).slice(2, 7)}`,
    en: r.en,
    hi: r.hi
  }));
}
