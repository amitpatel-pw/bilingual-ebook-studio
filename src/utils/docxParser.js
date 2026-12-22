import JSZip from 'jszip';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

// Complete Word Symbol Font -> Unicode mapping (handles ASCII & Private Use Area 0xF000+)
const SYMBOL_FONT_MAP = {
  0x20: ' ', 0x22: '∀', 0x24: '∃', 0x27: '∋', 0x2a: '∗', 0x2d: '−', 0x40: '≅',
  0x41: 'Α', 0x42: 'Β', 0x43: 'Χ', 0x44: 'Δ', 0x45: 'Ε', 0x46: 'Φ', 0x47: 'Γ',
  0x48: 'Η', 0x49: 'Ι', 0x4a: 'ϑ', 0x4b: 'Κ', 0x4c: 'Λ', 0x4d: 'Μ', 0x4e: 'Ν',
  0x4f: 'Ο', 0x50: 'Π', 0x51: 'Θ', 0x52: 'Ρ', 0x53: 'Σ', 0x54: 'Τ', 0x55: 'Υ',
  0x56: 'ς', 0x57: 'Ω', 0x58: 'Ξ', 0x59: 'Ψ', 0x5a: 'Ζ', 0x5c: '∴', 0x5e: '⊥',
  0x61: 'α', 0x62: 'β', 0x63: 'χ', 0x64: 'δ', 0x65: 'ε', 0x66: 'φ', 0x67: 'γ',
  0x68: 'η', 0x69: 'ι', 0x6a: 'ϕ', 0x6b: 'κ', 0x6c: 'λ', 0x6d: 'μ', 0x6e: 'ν',
  0x6f: 'ο', 0x70: 'π', 0x71: 'θ', 0x72: 'ρ', 0x73: 'σ', 0x74: 'τ', 0x75: 'υ',
  0x76: 'ϖ', 0x77: 'ω', 0x78: 'ξ', 0x79: 'ψ', 0x7a: 'ζ', 0x7e: '∼',
  0xa0: '€', 0xa1: 'ϒ', 0xa2: '′', 0xa3: '≤', 0xa4: '⁄', 0xa5: '∞', 0xa6: 'ƒ',
  0xa7: '♣', 0xa8: '♦', 0xa9: '♥', 0xaa: '♠', 0xab: '↔', 0xac: '←', 0xad: '↑',
  0xae: '→', 0xaf: '↓', 0xb0: '°', 0xb1: '±', 0xb2: '″', 0xb3: '≥', 0xb4: '×',
  0xb5: '∝', 0xb6: '∂', 0xb7: '•', 0xb8: '÷', 0xb9: '≠', 0xba: '≡', 0xbb: '≈',
  0xbc: '…', 0xbd: '∣', 0xbe: '─', 0xbf: '↵', 0xc0: 'ℵ', 0xc1: 'ℑ', 0xc2: 'ℜ',
  0xc3: '℘', 0xc4: '⊗', 0xc5: '⊕', 0xc6: '∅', 0xc7: '∩', 0xc8: '∪', 0xc9: '⊃',
  0xca: '⊇', 0xcb: '⊄', 0xcc: '⊂', 0xcd: '⊆', 0xce: '∈', 0xcf: '∉', 0xd0: '∠',
  0xd1: '∇', 0xd2: '®', 0xd3: '©', 0xd4: '™', 0xd5: '∏', 0xd6: '√', 0xd7: '⋅',
  0xd8: '¬', 0xd9: '∧', 0xda: '∨', 0xdb: '⇔', 0xdc: '⇐', 0xdd: '⇑', 0xde: '⇒',
  0xdf: '⇓', 0xe0: '◊', 0xe1: '⟨', 0xe5: '∑', 0xf1: '⟩', 0xf2: '∫'
};

// MT Extra (MathType) common symbol mapping
const MT_EXTRA_MAP = {
  0x22: '″', 0x23: '‴', 0x26: '∦', 0x27: '′', 0x31: 'ℏ', 0x32: 'ƛ', 0x36: '△',
  0x37: '▽', 0x3a: '∵', 0x3b: '∴', 0x3c: '∠', 0x3d: '∡', 0x3e: '∢', 0x43: '⋯',
  0x44: '⋮', 0x45: '⋱', 0x46: '⋰', 0x4b: '⋯', 0x4c: '…', 0x4d: '⋮', 0x62: '∘',
  0x63: '∙', 0x66: '⌢', 0x68: '→', 0x6c: 'ℓ', 0x70: '∥', 0x71: '⊥', 0x75: '∪',
  0x76: '∩'
};

// Common Wingdings arrows & bullets
const WINGDINGS_MAP = {
  0x6c: '●', 0x6e: '■', 0x70: '□', 0x71: '❑', 0x75: '◆', 0x76: '❖', 0x77: '❖',
  0xa7: '▪', 0xa8: '◻', 0xd8: '➢', 0xe0: '➔', 0xe8: '➔', 0xf0: '⇨', 0xfc: '✓',
  0xfb: '✗', 0xfd: '☒', 0xfe: '☑'
};

function mapSymbolCode(fontName = '', code) {
  const f = fontName.toLowerCase();
  const normalized = code >= 0xf000 && code <= 0xf0ff ? code - 0xf000 : code;
  if (f.includes('mt extra')) {
    return MT_EXTRA_MAP[normalized] || SYMBOL_FONT_MAP[normalized] || String.fromCharCode(normalized);
  }
  if (f.includes('wingding') || f.includes('webding')) {
    return WINGDINGS_MAP[normalized] || '▸';
  }
  if (f.includes('symbol')) {
    return SYMBOL_FONT_MAP[normalized] || String.fromCharCode(normalized);
  }
  return String.fromCharCode(code);
}

function decodeSymbolRunText(fontName, text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    out += mapSymbolCode(fontName, code);
  }
  return out;
}

function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLocalName(node) {
  if (!node) return '';
  return node.localName || (node.nodeName ? node.nodeName.split(':').pop() : '');
}

function getDirectChildren(node, localName) {
  const res = [];
  if (!node || !node.childNodes) return res;
  for (let i = 0; i < node.childNodes.length; i++) {
    const child = node.childNodes[i];
    if (child.nodeType === 1 && (!localName || getLocalName(child) === localName)) {
      res.push(child);
    }
  }
  return res;
}

function findFirstDirect(node, localName) {
  const arr = getDirectChildren(node, localName);
  return arr.length ? arr[0] : null;
}

function getAttr(node, name) {
  if (!node || !node.attributes) return null;
  for (let i = 0; i < node.attributes.length; i++) {
    const attr = node.attributes[i];
    const lname = attr.localName || attr.name.split(':').pop();
    if (lname === name) return attr.value;
  }
  return null;
}

/**
 * Converts Word OMML (Office Math Markup Language) into crisp styled HTML.
 * Supports fractions, powers, subscripts, stacked sub-sup, roots, functions (sin/cos/tan/log/lim),
 * limits, accents, bars, brackets, matrices, equation arrays, and symbols.
 */
export function convertOmmlToHtml(node) {
  if (!node) return '';
  if (node.nodeType === 3) return escapeHtml(node.nodeValue || '');
  if (node.nodeType !== 1) return '';

  const tag = getLocalName(node);

  // Skip property-only nodes
  if (
    [
      'rPr', 'ctrlPr', 'sSupPr', 'sSubPr', 'sSubSupPr', 'sPrePr', 'fPr', 'dPr',
      'radPr', 'oMathParaPr', 'naryPr', 'funcPr', 'accPr', 'barPr', 'groupChrPr',
      'mPr', 'eqArrPr', 'limLowPr', 'limUppPr', 'boxPr', 'borderBoxPr', 'pPr'
    ].includes(tag)
  ) {
    return '';
  }

  if (tag === 't') {
    return escapeHtml(node.textContent || '');
  }

  if (tag === 'r') {
    let fontName = '';
    const rPr = findFirstDirect(node, 'rPr');
    if (rPr) {
      const rFonts = findFirstDirect(rPr, 'rFonts');
      if (rFonts) {
        fontName = getAttr(rFonts, 'ascii') || getAttr(rFonts, 'hAnsi') || '';
      }
    }
    const isSymbolFont = /symbol|mt extra|wingding/i.test(fontName);
    let out = '';
    for (const child of getDirectChildren(node)) {
      const ctag = getLocalName(child);
      if (ctag === 't') {
        const raw = child.textContent || '';
        out += escapeHtml(isSymbolFont ? decodeSymbolRunText(fontName, raw) : raw);
      } else if (ctag === 'sym') {
        const sFont = getAttr(child, 'font') || 'Symbol';
        const sChar = parseInt(getAttr(child, 'char') || '0', 16);
        if (sChar) out += escapeHtml(mapSymbolCode(sFont, sChar));
      }
    }
    return out;
  }

  if (tag === 'f') {
    const fPr = findFirstDirect(node, 'fPr');
    const fTypeNode = fPr ? findFirstDirect(fPr, 'type') : null;
    const fType = fTypeNode ? getAttr(fTypeNode, 'val') : 'bar';
    const numNode = findFirstDirect(node, 'num');
    const denNode = findFirstDirect(node, 'den');
    const numHtml = numNode ? convertOmmlChildren(numNode) : '';
    const denHtml = denNode ? convertOmmlChildren(denNode) : '';

    if (fType === 'lin') {
      return `<span class="math-lin-frac">${numHtml}/${denHtml}</span>`;
    }
    const noBarClass = fType === 'noBar' ? ' math-frac-nobar' : '';
    return `<span class="math-frac${noBarClass}"><span class="math-num">${numHtml}</span><span class="math-den">${denHtml}</span></span>`;
  }

  if (tag === 'sSup') {
    const eNode = findFirstDirect(node, 'e');
    const supNode = findFirstDirect(node, 'sup');
    return `${convertOmmlChildren(eNode)}<sup class="math-sup">${convertOmmlChildren(supNode)}</sup>`;
  }

  if (tag === 'sSub') {
    const eNode = findFirstDirect(node, 'e');
    const subNode = findFirstDirect(node, 'sub');
    return `${convertOmmlChildren(eNode)}<sub class="math-sub">${convertOmmlChildren(subNode)}</sub>`;
  }

  if (tag === 'sSubSup') {
    const eNode = findFirstDirect(node, 'e');
    const subNode = findFirstDirect(node, 'sub');
    const supNode = findFirstDirect(node, 'sup');
    return `${convertOmmlChildren(eNode)}<span class="math-subsup"><span class="math-subsup-sub">${convertOmmlChildren(subNode)}</span><span class="math-subsup-sup">${convertOmmlChildren(supNode)}</span></span>`;
  }

  if (tag === 'sPre') {
    const subNode = findFirstDirect(node, 'sub');
    const supNode = findFirstDirect(node, 'sup');
    const eNode = findFirstDirect(node, 'e');
    return `<span class="math-subsup"><span class="math-subsup-sub">${convertOmmlChildren(subNode)}</span><span class="math-subsup-sup">${convertOmmlChildren(supNode)}</span></span>${convertOmmlChildren(eNode)}`;
  }

  if (tag === 'func') {
    const fNameNode = findFirstDirect(node, 'fName');
    const eNode = findFirstDirect(node, 'e');
    return `<span class="math-func">${convertOmmlChildren(fNameNode)}</span>${convertOmmlChildren(eNode)}`;
  }

  if (tag === 'limLow') {
    const eNode = findFirstDirect(node, 'e');
    const limNode = findFirstDirect(node, 'lim');
    return `<span class="math-lim"><span>${convertOmmlChildren(eNode)}</span><span class="math-lim-sub">${convertOmmlChildren(limNode)}</span></span>`;
  }

  if (tag === 'limUpp') {
    const eNode = findFirstDirect(node, 'e');
    const limNode = findFirstDirect(node, 'lim');
    return `<span class="math-lim"><span class="math-lim-sup">${convertOmmlChildren(limNode)}</span><span>${convertOmmlChildren(eNode)}</span></span>`;
  }

  if (tag === 'rad') {
    const radPr = findFirstDirect(node, 'radPr');
    const degHideNode = radPr ? findFirstDirect(radPr, 'degHide') : null;
    const degHidden = degHideNode && getAttr(degHideNode, 'val') !== '0';
    const degNode = findFirstDirect(node, 'deg');
    const eNode = findFirstDirect(node, 'e');
    const degHtml = !degHidden && degNode ? convertOmmlChildren(degNode).trim() : '';
    const degPrefix = degHtml ? `<sup class="math-rad-deg">${degHtml}</sup>` : '';
    return `<span class="math-rad">${degPrefix}<span class="math-rad-sym">√</span><span class="math-rad-body">${convertOmmlChildren(eNode)}</span></span>`;
  }

  if (tag === 'd') {
    const dPr = findFirstDirect(node, 'dPr');
    let beg = '(';
    let end = ')';
    let sep = ',';
    if (dPr) {
      const begNode = findFirstDirect(dPr, 'begChr');
      const endNode = findFirstDirect(dPr, 'endChr');
      const sepNode = findFirstDirect(dPr, 'sepChr');
      if (begNode) beg = getAttr(begNode, 'val') ?? '(';
      if (endNode) end = getAttr(endNode, 'val') ?? ')';
      if (sepNode) sep = getAttr(sepNode, 'val') ?? ',';
    }
    const eNodes = getDirectChildren(node, 'e');
    const inner = eNodes.map((e) => convertOmmlChildren(e)).join(escapeHtml(sep));
    return `<span class="math-delim">${escapeHtml(beg)}${inner}${escapeHtml(end)}</span>`;
  }

  if (tag === 'nary') {
    const naryPr = findFirstDirect(node, 'naryPr');
    let chr = '∫';
    if (naryPr) {
      const chrNode = findFirstDirect(naryPr, 'chr');
      if (chrNode) chr = getAttr(chrNode, 'val') || '∑';
    }
    const sub = convertOmmlChildren(findFirstDirect(node, 'sub'));
    const sup = convertOmmlChildren(findFirstDirect(node, 'sup'));
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    const limits =
      sub || sup
        ? `<span class="math-subsup"><span class="math-subsup-sub">${sub}</span><span class="math-subsup-sup">${sup}</span></span>`
        : '';
    return `<span class="math-nary">${escapeHtml(chr)}${limits}${e}</span>`;
  }

  if (tag === 'acc') {
    const accPr = findFirstDirect(node, 'accPr');
    let chr = '\u0302';
    if (accPr) {
      const chrNode = findFirstDirect(accPr, 'chr');
      if (chrNode) chr = getAttr(chrNode, 'val') || '\u0302';
    }
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    if (chr === '\u0304' || chr === '\u0305' || chr === '¯') {
      return `<span class="math-bar-top">${e}</span>`;
    }
    return `<span class="math-acc">${e}${escapeHtml(chr)}</span>`;
  }

  if (tag === 'bar') {
    const barPr = findFirstDirect(node, 'barPr');
    const posNode = barPr ? findFirstDirect(barPr, 'pos') : null;
    const pos = posNode ? getAttr(posNode, 'val') : 'top';
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    return `<span class="${pos === 'bot' ? 'math-bar-bot' : 'math-bar-top'}">${e}</span>`;
  }

  if (tag === 'groupChr') {
    const gcPr = findFirstDirect(node, 'groupChrPr');
    const chrNode = gcPr ? findFirstDirect(gcPr, 'chr') : null;
    const chr = chrNode ? getAttr(chrNode, 'val') : '⏟';
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    return `<span class="math-lim"><span>${e}</span><span class="math-lim-sub">${escapeHtml(chr)}</span></span>`;
  }

  if (tag === 'borderBox') {
    return `<span class="math-border-box">${convertOmmlChildren(findFirstDirect(node, 'e'))}</span>`;
  }

  if (tag === 'eqArr') {
    const lines = getDirectChildren(node, 'e')
      .map((e) => `<div>${convertOmmlChildren(e)}</div>`)
      .join('');
    return `<span class="math-eqarr">${lines}</span>`;
  }

  if (tag === 'm') {
    const rows = getDirectChildren(node, 'mr')
      .map((mr) => {
        const cells = getDirectChildren(mr, 'e')
          .map((e) => `<td>${convertOmmlChildren(e)}</td>`)
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');
    return `<table class="math-matrix"><tbody>${rows}</tbody></table>`;
  }

  if (tag === 'oMath' || tag === 'oMathPara') {
    const inner = convertOmmlChildren(node);
    return `<span class="math-expr">${inner}</span>`;
  }

  return convertOmmlChildren(node);
}

function convertOmmlChildren(node) {
  if (!node || !node.childNodes) return '';
  let out = '';
  for (let i = 0; i < node.childNodes.length; i++) {
    out += convertOmmlToHtml(node.childNodes[i]);
  }
  return out;
}

function getMimeType(path) {
  const ext = (path.split('.').pop() || '').toLowerCase();
  const map = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    bmp: 'image/bmp',
    wmf: 'image/wmf',
    emf: 'image/emf'
  };
  return map[ext] || 'image/png';
}

function parseVmlDimensions(node) {
  let widthPx = null;
  let heightPx = null;
  if (!node || !node.getElementsByTagName) return { widthPx, heightPx };
  const all = node.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const lname = getLocalName(el);
    if (lname === 'shape' || lname === 'rect' || lname === 'oval') {
      const style = el.getAttribute('style') || '';
      const wMatch = style.match(/width\s*:\s*([\d.]+)(pt|px|in|cm)/i);
      const hMatch = style.match(/height\s*:\s*([\d.]+)(pt|px|in|cm)/i);
      const toPx = (val, unit) => {
        const n = parseFloat(val);
        if (unit.toLowerCase() === 'pt') return Math.round(n * 1.333);
        if (unit.toLowerCase() === 'in') return Math.round(n * 96);
        if (unit.toLowerCase() === 'cm') return Math.round(n * 37.8);
        return Math.round(n);
      };
      if (wMatch) widthPx = toPx(wMatch[1], wMatch[2]);
      if (hMatch) heightPx = toPx(hMatch[1], hMatch[2]);
    } else if (lname === 'extent' || lname === 'ext') {
      const cx = parseInt(el.getAttribute('cx') || '0', 10);
      const cy = parseInt(el.getAttribute('cy') || '0', 10);
      if (cx > 0 && !widthPx) widthPx = Math.round(cx / 9525);
      if (cy > 0 && !heightPx) heightPx = Math.round(cy / 9525);
    }
  }
  return { widthPx, heightPx };
}

function isOleMathObject(node) {
  if (!node || !node.getElementsByTagName) return false;
  const all = node.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    if (getLocalName(el) === 'OLEObject') {
      const progId = (el.getAttribute('ProgID') || '').toLowerCase();
      if (progId.includes('equation') || progId.includes('mathtype') || progId.includes('dsmt')) {
        return true;
      }
      return true;
    }
  }
  return false;
}

function extractImagesInNode(node, mediaMap) {
  const imgs = [];
  if (!node || !node.getElementsByTagName) return imgs;

  const dims = parseVmlDimensions(node);
  const oleMath = isOleMathObject(node);
  const allNodes = node.getElementsByTagName('*');
  for (let i = 0; i < allNodes.length; i++) {
    const el = allNodes[i];
    const lname = getLocalName(el);
    if (lname === 'blip') {
      const rId = getAttr(el, 'embed') || getAttr(el, 'link');
      if (rId && mediaMap[rId]) {
        imgs.push({ src: mediaMap[rId], isMathType: oleMath, ...dims });
      }
    } else if (lname === 'imagedata') {
      const rId = getAttr(el, 'id');
      if (rId && mediaMap[rId]) {
        imgs.push({ src: mediaMap[rId], isMathType: oleMath || (dims.heightPx && dims.heightPx <= 48), ...dims });
      }
    }
  }
  return imgs;
}

function parseRun(runNode, mediaMap) {
  let html = '';
  let plain = '';
  let hasImage = false;
  let hasMathType = false;
  let isBold = false;
  let isItalic = false;
  let isUnderline = false;
  let vertAlign = null;
  let fontName = '';

  const rPr = findFirstDirect(runNode, 'rPr');
  if (rPr) {
    const bNode = findFirstDirect(rPr, 'b');
    if (bNode && getAttr(bNode, 'val') !== '0' && getAttr(bNode, 'val') !== 'false') isBold = true;
    const iNode = findFirstDirect(rPr, 'i');
    if (iNode && getAttr(iNode, 'val') !== '0' && getAttr(iNode, 'val') !== 'false') isItalic = true;
    const uNode = findFirstDirect(rPr, 'u');
    if (uNode && getAttr(uNode, 'val') !== 'none') isUnderline = true;
    const vNode = findFirstDirect(rPr, 'vertAlign');
    if (vNode) vertAlign = getAttr(vNode, 'val');
    const rFonts = findFirstDirect(rPr, 'rFonts');
    if (rFonts) {
      fontName = getAttr(rFonts, 'ascii') || getAttr(rFonts, 'hAnsi') || getAttr(rFonts, 'cs') || '';
    }
  }

  const isSymbolFont = /symbol|mt extra|wingding|webding/i.test(fontName);

  for (const child of getDirectChildren(runNode)) {
    const ctag = getLocalName(child);
    if (ctag === 't') {
      const rawText = child.textContent || '';
      const decoded = isSymbolFont ? decodeSymbolRunText(fontName, rawText) : rawText;
      plain += decoded;
      html += escapeHtml(decoded);
    } else if (ctag === 'sym') {
      const symFont = getAttr(child, 'font') || fontName || 'Symbol';
      const symHex = getAttr(child, 'char') || '';
      const symCode = parseInt(symHex, 16);
      if (!isNaN(symCode) && symCode > 0) {
        const ch = mapSymbolCode(symFont, symCode);
        plain += ch;
        html += escapeHtml(ch);
      }
    } else if (ctag === 'tab') {
      plain += '  ';
      html += '&nbsp;&nbsp;';
    } else if (ctag === 'br') {
      plain += '\n';
      html += '<br/>';
    } else if (ctag === 'drawing' || ctag === 'pict' || ctag === 'object') {
      const imgs = extractImagesInNode(child, mediaMap);
      for (const imgObj of imgs) {
        if (imgObj.isMathType) {
          hasMathType = true;
          const styleAttr = imgObj.heightPx
            ? ` style="height:${Math.max(14, Math.min(imgObj.heightPx, 64))}px;width:auto;"`
            : '';
          html += `<img src="${imgObj.src}" class="math-mathtype-img" alt="equation"${styleAttr} />`;
          plain += ' [eq] ';
        } else {
          hasImage = true;
          const origW = imgObj.widthPx ? ` data-orig-w="${imgObj.widthPx}"` : '';
          const origH = imgObj.heightPx ? ` data-orig-h="${imgObj.heightPx}"` : '';
          html += `<img src="${imgObj.src}" class="ebook-img"${origW}${origH} alt="diagram" />`;
        }
      }
    }
  }

  if (html && !hasImage && !hasMathType) {
    if (vertAlign === 'superscript') html = `<sup class="math-sup">${html}</sup>`;
    if (vertAlign === 'subscript') html = `<sub class="math-sub">${html}</sub>`;
    if (isBold) html = `<strong>${html}</strong>`;
    if (isItalic) html = `<em>${html}</em>`;
    if (isUnderline) html = `<u>${html}</u>`;
  }

  return { html, plain, hasImage, hasMathType, isBold };
}

function classifyBlock(plainText, { hasMath, hasImage, isList, isHeadingStyle, isMostlyBold, index }) {
  const t = plainText.trim();
  if (!t && hasImage) return 'image';

  // Question detection (EN & HI)
  if (/^(Q\.?\s*\d*|Ques\.?|Question|Ex\.?\s*\d*|Example|प्रश्न\.?\s*\d*|उदाहरण\.?\s*\d*)/i.test(t)) {
    return 'question';
  }

  // Solution detection (EN & HI)
  if (/^(Sol\.?|Solution|Ans\.?|Answer|हल\.?|हल:|उत्तर\.?|उत्तर:)/i.test(t)) {
    return 'solution';
  }

  // First title
  if (index === 0 && t.length <= 80) {
    return 'chapter-title';
  }

  // Topic / Heading detection
  const looksLikeTopic =
    isHeadingStyle ||
    (t.endsWith(':') && t.length <= 85 && !t.startsWith('⇒') && !t.startsWith('∴')) ||
    (/^[A-Z][A-Z\s&()/-]{4,60}:?$/.test(t) && !hasMath) ||
    (/^(Algebraic|Algebric|Quadratic|Cubic|Remainder|Factor|Value Putting|Nature of Roots|Discriminant|Trigonometr|Identities|द्विघात|त्रिघात|शेषफल|गुणनखंड|मान स्थापित|मूलों की प्रकृति|विविक्तकर|त्रिकोणमिति)/i.test(t) && t.length <= 95);

  if (looksLikeTopic) return 'topic';

  // Pure or mostly formula line
  if (
    hasMath &&
    (t.length <= 105 || /^[a-zA-Z0-9⇒∴(√]/.test(t)) &&
    !/^(Where|Note|Here|Now|Let|Put|Given|If |Since|When|First|While|To keep|यहाँ|जहाँ|अब|चूँकि|मान रखते|सबसे पहले|यदि आप|गणना|जब )/i.test(t)
  ) {
    return isList ? 'pointer' : 'formula';
  }

  if (isList) return 'pointer';
  if (hasImage) return 'image';
  if (isMostlyBold && t.length <= 75) return 'topic';

  return 'text';
}

function parseParagraph(pNode, mediaMap, blockIndex) {
  let html = '';
  let plain = '';
  let hasMath = false;
  let hasImage = false;
  let boldChars = 0;
  let totalChars = 0;
  let isList = false;
  let isHeadingStyle = false;

  const pPr = findFirstDirect(pNode, 'pPr');
  if (pPr) {
    if (findFirstDirect(pPr, 'numPr')) isList = true;
    const pStyle = findFirstDirect(pPr, 'pStyle');
    if (pStyle) {
      const val = (getAttr(pStyle, 'val') || '').toLowerCase();
      if (val.includes('heading') || val.includes('title')) isHeadingStyle = true;
      if (val.includes('list')) isList = true;
    }
  }

  for (const child of getDirectChildren(pNode)) {
    const ctag = getLocalName(child);
    if (ctag === 'r') {
      const res = parseRun(child, mediaMap);
      html += res.html;
      plain += res.plain;
      if (res.hasImage) hasImage = true;
      if (res.hasMathType) hasMath = true;
      const len = res.plain.trim().length;
      totalChars += len;
      if (res.isBold) boldChars += len;
    } else if (ctag === 'oMath' || ctag === 'oMathPara') {
      hasMath = true;
      const mathHtml = convertOmmlToHtml(child);
      html += mathHtml;
      plain += child.textContent || '';
    } else if (ctag === 'hyperlink') {
      for (const r of getDirectChildren(child, 'r')) {
        const res = parseRun(r, mediaMap);
        html += res.html;
        plain += res.plain;
        if (res.hasImage) hasImage = true;
        if (res.hasMathType) hasMath = true;
      }
    }
  }

  const cleanPlain = plain.replace(/\s+/g, ' ').trim();
  if (!cleanPlain && !hasImage && !hasMath) return null;

  const isMostlyBold = totalChars > 0 && boldChars / totalChars > 0.75;
  const type = classifyBlock(cleanPlain, {
    hasMath,
    hasImage,
    isList,
    isHeadingStyle,
    isMostlyBold,
    index: blockIndex
  });

  return {
    id: `blk_${blockIndex}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    html: html.trim(),
    plain: cleanPlain,
    hasMath,
    hasImage,
    isList
  };
}

function parseTable(tblNode, mediaMap, blockIndex) {
  const rows = getDirectChildren(tblNode, 'tr');
  let tableHtml = '<table class="ebook-table"><tbody>';
  let plainParts = [];

  rows.forEach((tr, rIdx) => {
    tableHtml += '<tr>';
    const cells = getDirectChildren(tr, 'tc');
    cells.forEach((tc) => {
      const tag = rIdx === 0 ? 'th' : 'td';
      let cellHtml = '';
      for (const p of getDirectChildren(tc, 'p')) {
        const parsed = parseParagraph(p, mediaMap, 999);
        if (parsed) {
          cellHtml += `<div>${parsed.html}</div>`;
          plainParts.push(parsed.plain);
        }
      }
      tableHtml += `<${tag}>${cellHtml}</${tag}>`;
    });
    tableHtml += '</tr>';
  });

  tableHtml += '</tbody></table>';
  return {
    id: `tbl_${blockIndex}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'table',
    html: tableHtml,
    plain: plainParts.join(' | ').trim(),
    hasMath: false,
    hasImage: tableHtml.includes('<img'),
    isList: false
  };
}

/**
 * Main DOCX Parser: Accepts ArrayBuffer / Uint8Array / Blob / File
 * Returns { title, blocks, stats }
 */
export async function parseDocxArrayBuffer(arrayBuffer, fallbackTitle = 'Untitled Chapter') {
  const zip = await JSZip.loadAsync(arrayBuffer);

  // 1. Load relationships to map rId -> base64 image data URI
  const mediaMap = {};
  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (relsFile) {
    const relsXml = await relsFile.async('string');
    const relsDoc = new DOMParser().parseFromString(relsXml, 'application/xml');
    const rels = relsDoc.getElementsByTagName('Relationship');
    for (let i = 0; i < rels.length; i++) {
      const rel = rels[i];
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target') || '';
      if (target.includes('media/')) {
        const normalized = target.startsWith('/') ? target.slice(1) : `word/${target.replace(/^word\//, '')}`;
        const mediaFile = zip.file(normalized);
        if (mediaFile) {
          const base64 = await mediaFile.async('base64');
          mediaMap[id] = `data:${getMimeType(normalized)};base64,${base64}`;
        }
      }
    }
  }

  // 2. Parse word/document.xml
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Invalid DOCX: word/document.xml not found');
  }
  const docXml = await docFile.async('string');
  const doc = new DOMParser().parseFromString(docXml, 'application/xml');

  const body = doc.getElementsByTagNameNS(W_NS, 'body')[0] || doc.getElementsByTagName('w:body')[0];
  if (!body) {
    throw new Error('Invalid DOCX: document body not found');
  }

  const blocks = [];
  let mathCount = 0;
  let imageCount = 0;
  let tableCount = 0;

  for (const child of getDirectChildren(body)) {
    const ctag = getLocalName(child);
    if (ctag === 'p') {
      const blk = parseParagraph(child, mediaMap, blocks.length);
      if (blk) {
        if (blk.hasMath) mathCount++;
        if (blk.hasImage) imageCount++;
        blocks.push(blk);
      }
    } else if (ctag === 'tbl') {
      const tbl = parseTable(child, mediaMap, blocks.length);
      tableCount++;
      blocks.push(tbl);
    }
  }

  const title =
    blocks.length && (blocks[0].type === 'chapter-title' || blocks[0].plain.length <= 70)
      ? blocks[0].plain
      : fallbackTitle;

  return {
    title,
    blocks,
    stats: {
      totalBlocks: blocks.length,
      mathBlocks: mathCount,
      imageBlocks: imageCount,
      tableBlocks: tableCount
    }
  };
}
