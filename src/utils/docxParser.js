import JSZip from 'jszip';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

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
 * Converts Word OMML (Office Math Markup Language) into crisp styled HTML
 * so fractions, powers, roots, brackets, matrices, and integrals render cleanly in PDF.
 */
export function convertOmmlToHtml(node) {
  if (!node) return '';
  if (node.nodeType === 3) return escapeHtml(node.nodeValue || '');
  if (node.nodeType !== 1) return '';

  const tag = getLocalName(node);

  // Skip property-only nodes
  if (
    [
      'rPr', 'ctrlPr', 'sSupPr', 'sSubPr', 'sSubSupPr', 'fPr', 'dPr',
      'radPr', 'oMathParaPr', 'naryPr', 'funcPr', 'accPr', 'barPr',
      'mPr', 'eqArrPr', 'limLowPr', 'limUppPr', 'boxPr', 'borderBoxPr',
      'pPr'
    ].includes(tag)
  ) {
    return '';
  }

  if (tag === 't') {
    return escapeHtml(node.textContent || '');
  }

  if (tag === 'r') {
    let out = '';
    for (const child of getDirectChildren(node)) {
      const ctag = getLocalName(child);
      if (ctag === 't') out += escapeHtml(child.textContent || '');
    }
    return out;
  }

  if (tag === 'f') {
    const numNode = findFirstDirect(node, 'num');
    const denNode = findFirstDirect(node, 'den');
    const numHtml = numNode ? convertOmmlChildren(numNode) : '';
    const denHtml = denNode ? convertOmmlChildren(denNode) : '';
    return `<span class="math-frac"><span class="math-num">${numHtml}</span><span class="math-den">${denHtml}</span></span>`;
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
    return `${convertOmmlChildren(eNode)}<sub class="math-sub">${convertOmmlChildren(subNode)}</sub><sup class="math-sup">${convertOmmlChildren(supNode)}</sup>`;
  }

  if (tag === 'rad') {
    const degNode = findFirstDirect(node, 'deg');
    const eNode = findFirstDirect(node, 'e');
    const degHtml = degNode ? convertOmmlChildren(degNode).trim() : '';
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
    let chr = '∑';
    if (naryPr) {
      const chrNode = findFirstDirect(naryPr, 'chr');
      if (chrNode) chr = getAttr(chrNode, 'val') || '∑';
    }
    const sub = convertOmmlChildren(findFirstDirect(node, 'sub'));
    const sup = convertOmmlChildren(findFirstDirect(node, 'sup'));
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    return `<span class="math-nary">${escapeHtml(chr)}${sub ? `<sub>${sub}</sub>` : ''}${sup ? `<sup>${sup}</sup>` : ''}${e}</span>`;
  }

  if (tag === 'acc') {
    const accPr = findFirstDirect(node, 'accPr');
    let chr = '̄';
    if (accPr) {
      const chrNode = findFirstDirect(accPr, 'chr');
      if (chrNode) chr = getAttr(chrNode, 'val') || '̄';
    }
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    return `<span class="math-acc">${e}${escapeHtml(chr)}</span>`;
  }

  if (tag === 'bar') {
    const e = convertOmmlChildren(findFirstDirect(node, 'e'));
    return `<span class="math-bar">${e}</span>`;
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
    bmp: 'image/bmp'
  };
  return map[ext] || 'image/png';
}

function extractImagesInNode(node, mediaMap) {
  const imgs = [];
  if (!node || !node.getElementsByTagName) return imgs;

  const allNodes = node.getElementsByTagName('*');
  for (let i = 0; i < allNodes.length; i++) {
    const el = allNodes[i];
    const lname = getLocalName(el);
    if (lname === 'blip') {
      const rId = getAttr(el, 'embed') || getAttr(el, 'link');
      if (rId && mediaMap[rId]) imgs.push(mediaMap[rId]);
    } else if (lname === 'imagedata') {
      const rId = getAttr(el, 'id');
      if (rId && mediaMap[rId]) imgs.push(mediaMap[rId]);
    }
  }
  return imgs;
}

function parseRun(runNode, mediaMap) {
  let html = '';
  let plain = '';
  let hasImage = false;
  let isBold = false;
  let isItalic = false;
  let isUnderline = false;
  let vertAlign = null;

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
  }

  for (const child of getDirectChildren(runNode)) {
    const ctag = getLocalName(child);
    if (ctag === 't') {
      const text = child.textContent || '';
      plain += text;
      html += escapeHtml(text);
    } else if (ctag === 'tab') {
      plain += '  ';
      html += '&nbsp;&nbsp;';
    } else if (ctag === 'br') {
      plain += '\n';
      html += '<br/>';
    } else if (ctag === 'drawing' || ctag === 'pict') {
      const imgs = extractImagesInNode(child, mediaMap);
      for (const src of imgs) {
        hasImage = true;
        html += `<img src="${src}" class="ebook-img" alt="diagram" />`;
      }
    }
  }

  if (html && !hasImage) {
    if (vertAlign === 'superscript') html = `<sup>${html}</sup>`;
    if (vertAlign === 'subscript') html = `<sub>${html}</sub>`;
    if (isBold) html = `<strong>${html}</strong>`;
    if (isItalic) html = `<em>${html}</em>`;
    if (isUnderline) html = `<u>${html}</u>`;
  }

  return { html, plain, hasImage, isBold };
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
    (/^(Algebraic|Algebric|Quadratic|Cubic|Remainder|Factor|Value Putting|Nature of Roots|Discriminant|द्विघात|त्रिघात|शेषफल|गुणनखंड|मान स्थापित|मूलों की प्रकृति|विविक्तकर)/i.test(t) && t.length <= 95);

  if (looksLikeTopic) return 'topic';

  // Pure or mostly formula line
  if (hasMath && (t.length <= 95 || /^[a-zA-Z0-9⇒∴(√]/.test(t)) && !/^(Where|Note|Here|Now|Let|Put|Given|If |Since|When|First|While|To keep|यहाँ|जहाँ|अब|चूँकि|मान रखते|सबसे पहले|यदि आप|गणना|जब )/i.test(t)) {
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
      const len = res.plain.trim().length;
      totalChars += len;
      if (res.isBold) boldChars += len;
    } else if (ctag === 'oMath' || ctag === 'oMathPara') {
      hasMath = true;
      const mathHtml = convertOmmlToHtml(child);
      html += mathHtml;
      plain += (child.textContent || '');
    } else if (ctag === 'hyperlink') {
      for (const r of getDirectChildren(child, 'r')) {
        const res = parseRun(r, mediaMap);
        html += res.html;
        plain += res.plain;
        if (res.hasImage) hasImage = true;
      }
    }
  }

  const cleanPlain = plain.replace(/\s+/g, ' ').trim();
  if (!cleanPlain && !hasImage) return null;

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
