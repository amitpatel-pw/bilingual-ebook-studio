import React, { useState, useEffect, useRef } from 'react';
import {
  Edit3, Trash2, Plus, ArrowUp, ArrowDown, ImagePlus,
  Send, Smartphone, Youtube, ExternalLink, X, Check, Maximize2, Minimize2, Sparkles
} from 'lucide-react';

function PromoBannerCard({ banner }) {
  if (!banner || !banner.enabled) return null;
  const Wrapper = banner.ctaUrl ? 'a' : 'div';
  const wrapperProps = banner.ctaUrl
    ? { href: banner.ctaUrl, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  if (banner.mode === 'image' && banner.image) {
    return (
      <div className="promo-banner-block my-4">
        <Wrapper {...wrapperProps} className="block rounded-xl overflow-hidden shadow-md border border-slate-200">
          <img src={banner.image} alt="Promotional Banner" className="w-full h-auto block" />
        </Wrapper>
      </div>
    );
  }

  return (
    <div className="promo-banner-block my-4">
      <Wrapper
        {...wrapperProps}
        className="block rounded-xl p-4 text-white shadow-md transition hover:opacity-95"
        style={{
          background: `linear-gradient(135deg, ${banner.bgStart || '#4f46e5'}, ${banner.bgEnd || '#ec4899'})`
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="font-extrabold text-base leading-snug">{banner.title}</div>
            <div className="text-xs text-white/90 mt-0.5">{banner.subtitle}</div>
          </div>
          {banner.ctaText && (
            <span className="shrink-0 px-3.5 py-1.5 rounded-full bg-white text-slate-900 font-bold text-xs shadow inline-flex items-center gap-1">
              {banner.ctaText}
              <ExternalLink className="w-3 h-3" />
            </span>
          )}
        </div>
      </Wrapper>
    </div>
  );
}

/**
 * Helper: Update or clear data-custom-width on all .ebook-img tags inside an HTML string
 */
function updateImgWidthInHtml(html, newWidthPct) {
  if (!html) return html;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const imgs = doc.querySelectorAll('img.ebook-img');
    imgs.forEach((img) => {
      if (newWidthPct === null) {
        img.removeAttribute('data-custom-width');
        img.style.removeProperty('width');
        img.style.removeProperty('max-height');
      } else {
        const clamped = Math.max(15, Math.min(100, Math.round(newWidthPct)));
        img.setAttribute('data-custom-width', String(clamped));
        img.style.width = `${clamped}%`;
        img.style.maxHeight = 'none';
      }
    });
    return doc.body.firstChild.innerHTML;
  } catch {
    return html;
  }
}

function getImgCustomWidth(html) {
  if (!html) return null;
  const m = html.match(/data-custom-width=["'](\d+)["']/);
  return m ? parseInt(m[1], 10) : null;
}

function StyledBlock({ block, theme, editMode, onEdit, onQuickResizeImg }) {
  if (!block) {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`min-h-[20px] rounded ${
          editMode
            ? 'border border-dashed border-slate-200 hover:border-indigo-400 cursor-pointer flex items-center justify-center text-[10px] text-slate-400 py-1'
            : ''
        }`}
      >
        {editMode ? '+ Click to add text / image' : ''}
      </div>
    );
  }

  const hasDiagramImg = block.html && block.html.includes('ebook-img');
  const currentCustomW = hasDiagramImg ? getImgCustomWidth(block.html) : null;

  const baseEditClass = editMode
    ? 'relative group cursor-pointer hover:ring-2 hover:ring-indigo-400 rounded-md transition'
    : '';

  const editBadge = editMode ? (
    <div className="no-print opacity-0 group-hover:opacity-100 absolute -top-2.5 right-0 flex items-center gap-1 z-20">
      {hasDiagramImg && onQuickResizeImg && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-0.5 bg-slate-900/90 text-white rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow"
        >
          <button
            type="button"
            onClick={() => onQuickResizeImg((currentCustomW || 75) - 10)}
            className="hover:text-amber-300 px-1"
            title="Shrink Image (-10%)"
          >
            <Minimize2 className="w-2.5 h-2.5" />
          </button>
          <span className="px-0.5">{currentCustomW ? `${currentCustomW}%` : 'Auto'}</span>
          <button
            type="button"
            onClick={() => onQuickResizeImg((currentCustomW || 75) + 10)}
            className="hover:text-emerald-300 px-1"
            title="Enlarge Image (+10%)"
          >
            <Maximize2 className="w-2.5 h-2.5" />
          </button>
          {currentCustomW && (
            <button
              type="button"
              onClick={() => onQuickResizeImg(null)}
              className="hover:text-sky-300 px-1 border-l border-white/20"
              title="Reset to Smart Auto Size"
            >
              Auto
            </button>
          )}
        </div>
      )}
      <span className="bg-indigo-600 text-white p-1 rounded-full shadow">
        <Edit3 className="w-2.5 h-2.5" />
      </span>
    </div>
  ) : null;

  if (block.type === 'chapter-title') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`font-extrabold text-sm uppercase tracking-wide px-2.5 py-1.5 rounded-md ${baseEditClass}`}
        style={{ background: theme.topicBg, color: theme.topicColor, borderLeft: `4px solid ${theme.topicColor}` }}
      >
        {editBadge}
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === 'topic') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`font-bold px-2.5 py-1 rounded-md my-1 ${baseEditClass}`}
        style={{
          background: theme.topicBg,
          color: theme.topicColor,
          borderLeft: `3.5px solid ${theme.topicColor}`
        }}
      >
        {editBadge}
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === 'question') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`px-2.5 py-1.5 rounded-lg my-1 font-semibold ${baseEditClass}`}
        style={{
          background: theme.questionBg,
          color: theme.questionColor,
          borderLeft: `3.5px solid ${theme.questionColor}`
        }}
      >
        {editBadge}
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === 'solution') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`px-2.5 py-1.5 rounded-lg my-0.5 ${baseEditClass}`}
        style={{
          background: theme.solutionBg,
          color: theme.solutionColor,
          borderLeft: `3px solid ${theme.solutionColor}`
        }}
      >
        {editBadge}
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === 'formula') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`px-2.5 py-1.5 rounded-md my-0.5 font-medium text-slate-900 ${baseEditClass}`}
        style={{
          background: theme.formulaBg,
          borderLeft: `3px solid ${theme.formulaBorder}`
        }}
      >
        {editBadge}
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  if (block.type === 'pointer') {
    return (
      <div
        onClick={editMode ? onEdit : undefined}
        className={`flex items-start gap-1.5 py-0.5 text-slate-800 ${baseEditClass}`}
      >
        {editBadge}
        <span className="font-black shrink-0 mt-0.5" style={{ color: theme.pointerColor }}>
          ▸
        </span>
        <div className="flex-1" dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  }

  return (
    <div
      onClick={editMode ? onEdit : undefined}
      className={`py-0.5 text-slate-800 ${baseEditClass}`}
    >
      {editBadge}
      <div dangerouslySetInnerHTML={{ __html: block.html }} />
    </div>
  );
}

export default function EbookPreview({ config, chapters, setChapters, editMode }) {
  const [editingCell, setEditingCell] = useState(null);
  const canvasRef = useRef(null);

  const { theme, cover, watermark, footer, banners } = config;
  const imgCfg = config.imageSettings || {
    smartResize: true,
    globalScale: 85,
    maxHeightPx: 260,
    alignment: 'center'
  };

  /**
   * Smart Auto Image Resizer Engine:
   * Dynamically evaluates each .ebook-img's aspect ratio, native pixel dimensions,
   * and surrounding cell text density to fit cleanly inside the 50% bilingual column.
   */
  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const applySmartResize = (img) => {
      const customW = img.getAttribute('data-custom-width');
      if (customW) {
        img.style.width = `${customW}%`;
        img.style.maxHeight = 'none';
        return;
      }

      if (!imgCfg.smartResize) {
        img.style.width = `${imgCfg.globalScale}%`;
        img.style.maxHeight = `${imgCfg.maxHeightPx}px`;
        return;
      }

      const natW = img.naturalWidth || parseInt(img.getAttribute('data-orig-w') || '0', 10) || 300;
      const natH = img.naturalHeight || parseInt(img.getAttribute('data-orig-h') || '0', 10) || 200;
      const ratio = natW / Math.max(1, natH);

      // Measure surrounding text in the parent bilingual cell
      const cell = img.closest('.bilingual-cell') || img.parentElement;
      const textLen = cell ? (cell.textContent || '').trim().length : 0;

      // Tiny icon / inline stamp -> keep native crisp size
      if (natW <= 140 && natH <= 140) {
        img.style.width = `${natW}px`;
        img.style.maxHeight = `${Math.min(natH, imgCfg.maxHeightPx)}px`;
        return;
      }

      let targetPct = imgCfg.globalScale;
      if (ratio < 0.85) {
        // Tall / portrait diagram -> keep narrower so it doesn't push huge page gaps
        targetPct = Math.min(imgCfg.globalScale, textLen > 100 ? 50 : 60);
      } else if (ratio <= 1.35) {
        // Square-ish geometry figure
        targetPct = Math.min(imgCfg.globalScale, textLen > 140 ? 68 : 80);
      } else {
        // Wide chart / DI graph -> use more of the 50% column width
        targetPct = Math.min(imgCfg.globalScale, 96);
      }

      img.style.width = `${targetPct}%`;
      img.style.maxHeight = `${imgCfg.maxHeightPx}px`;
    };

    const imgs = container.querySelectorAll('img.ebook-img');
    const cleanups = [];
    imgs.forEach((img) => {
      if (img.complete) {
        applySmartResize(img);
      } else {
        const handler = () => applySmartResize(img);
        img.addEventListener('load', handler);
        cleanups.push(() => img.removeEventListener('load', handler));
      }
    });

    return () => cleanups.forEach((fn) => fn());
  }, [chapters, imgCfg.smartResize, imgCfg.globalScale, imgCfg.maxHeightPx, imgCfg.alignment, config.layoutMode]);

  const openEditor = (chapterId, rowId, side, block) => {
    setEditingCell({
      chapterId,
      rowId,
      side,
      html: block ? block.html : '',
      type: block ? block.type : 'text'
    });
  };

  const quickResizeBlockImage = (chapterId, rowId, side, newPct) => {
    setChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          rows: ch.rows.map((r) => {
            if (r.id !== rowId || !r[side]) return r;
            return {
              ...r,
              [side]: {
                ...r[side],
                html: updateImgWidthInHtml(r[side].html, newPct)
              }
            };
          })
        };
      })
    );
  };

  const saveEdit = () => {
    if (!editingCell) return;
    const { chapterId, rowId, side, html, type } = editingCell;
    const stripped = html.replace(/<[^>]+>/g, '').trim();

    setChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          rows: ch.rows.map((r) => {
            if (r.id !== rowId) return r;
            const updatedBlock = html.trim()
              ? {
                  id: r[side]?.id || `blk_${Date.now()}`,
                  type,
                  html: html.trim(),
                  plain: stripped,
                  hasMath: html.includes('math-expr') || html.includes('math-mathtype-img'),
                  hasImage: html.includes('ebook-img')
                }
              : null;
            return { ...r, [side]: updatedBlock };
          })
        };
      })
    );
    setEditingCell(null);
  };

  const insertImageIntoEditor = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditingCell((prev) => ({
        ...prev,
        html: `${prev.html}\n<img src="${reader.result}" class="ebook-img" alt="diagram" />`
      }));
    };
    reader.readAsDataURL(file);
  };

  const addRowToChapter = (chapterId, afterRowIdx) => {
    const newRow = {
      id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      en: { id: `en_${Date.now()}`, type: 'text', html: 'New English text...', plain: 'New English text...' },
      hi: { id: `hi_${Date.now()}`, type: 'text', html: 'नया हिन्दी टेक्स्ट...', plain: 'नया हिन्दी टेक्स्ट...' }
    };
    setChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const rows = [...ch.rows];
        rows.splice(afterRowIdx + 1, 0, newRow);
        return { ...ch, rows };
      })
    );
  };

  const deleteRow = (chapterId, rowId) => {
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId ? { ...ch, rows: ch.rows.filter((r) => r.id !== rowId) } : ch
      )
    );
  };

  const moveRow = (chapterId, rowIdx, dir) => {
    setChapters((prev) =>
      prev.map((ch) => {
        if (ch.id !== chapterId) return ch;
        const rows = [...ch.rows];
        const target = rowIdx + dir;
        if (target < 0 || target >= rows.length) return ch;
        [rows[rowIdx], rows[target]] = [rows[target], rows[rowIdx]];
        return { ...ch, rows };
      })
    );
  };

  const getBannersAt = (pos) => banners.filter((b) => b.enabled && b.position === pos);

  const editorHasDiagram = editingCell?.html?.includes('ebook-img');
  const editorImgWidth = editorHasDiagram ? getImgCustomWidth(editingCell.html) : null;

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 bg-slate-200/70 print:p-0 print:bg-white">
      {/* Repeating Print Watermark */}
      {watermark.enabled && (
        <div className="hidden print-only-fixed-watermark">
          {watermark.type === 'image' && watermark.image ? (
            <img
              src={watermark.image}
              alt="Watermark"
              style={{
                opacity: watermark.opacity,
                transform: `rotate(${watermark.angle}deg)`,
                maxWidth: '55%'
              }}
            />
          ) : (
            <div
              className="font-black uppercase tracking-widest select-none whitespace-nowrap"
              style={{
                color: watermark.color,
                opacity: watermark.opacity,
                fontSize: `${watermark.fontSize}px`,
                transform: `rotate(${watermark.angle}deg)`
              }}
            >
              {watermark.text}
            </div>
          )}
        </div>
      )}

      {/* Repeating Print Footer with Clickable Telegram / App / YouTube Links */}
      {footer.enabled && (
        <div
          className="hidden print-only-fixed-footer px-4 py-1.5 flex items-center justify-between text-[10px]"
          style={{ background: theme.footerBg, color: theme.footerText }}
        >
          <span className="font-semibold truncate max-w-[38%]">{footer.promoText}</span>
          <div className="flex items-center gap-3 font-bold">
            {footer.telegramEnabled && (
              <a href={footer.telegramUrl} className="inline-flex items-center gap-1 text-sky-300">
                <Send className="w-3 h-3" /> {footer.telegramLabel}
              </a>
            )}
            {footer.appEnabled && (
              <a href={footer.appUrl} className="inline-flex items-center gap-1 text-emerald-300">
                <Smartphone className="w-3 h-3" /> {footer.appLabel}
              </a>
            )}
            {footer.youtubeEnabled && (
              <a href={footer.youtubeUrl} className="inline-flex items-center gap-1 text-rose-300">
                <Youtube className="w-3 h-3" /> {footer.youtubeLabel}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Main E-Book Canvas */}
      <div
        ref={canvasRef}
        className={`ebook-canvas-wrapper ebook-img-align-${imgCfg.alignment} max-w-[210mm] mx-auto bg-white shadow-2xl rounded-xl overflow-hidden border border-slate-300 relative`}
        style={{ fontSize: `${config.fontSize}px`, lineHeight: config.lineHeight }}
      >
        {/* Screen-only subtle watermark preview */}
        {watermark.enabled && (
          <div className="no-print pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden">
            {watermark.type === 'image' && watermark.image ? (
              <img
                src={watermark.image}
                alt="Watermark"
                style={{
                  opacity: watermark.opacity * 0.7,
                  transform: `rotate(${watermark.angle}deg)`,
                  maxWidth: '300px'
                }}
              />
            ) : (
              <div
                className="font-black uppercase tracking-widest select-none whitespace-nowrap"
                style={{
                  color: watermark.color,
                  opacity: watermark.opacity * 0.7,
                  fontSize: `${watermark.fontSize}px`,
                  transform: `rotate(${watermark.angle}deg)`
                }}
              >
                {watermark.text}
              </div>
            )}
          </div>
        )}

        {/* 1. COVER PAGE */}
        {cover.enabled && (
          <section className="ebook-cover-page relative flex flex-col justify-between overflow-hidden">
            {cover.mode === 'image' && cover.customImage ? (
              <img
                src={cover.customImage}
                alt="E-Book Cover"
                className="w-full h-full object-cover min-h-[266mm]"
              />
            ) : (
              <div
                className="min-h-[266mm] p-10 flex flex-col justify-between text-white relative"
                style={{
                  background: `linear-gradient(145deg, ${cover.bgStart}, ${cover.bgEnd})`
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold tracking-widest uppercase shadow"
                    style={{ background: theme.accentColor, color: '#111827' }}
                  >
                    {config.editionBadge}
                  </span>
                  {cover.logoImage && (
                    <img src={cover.logoImage} alt="Brand Logo" className="h-14 w-auto rounded-lg bg-white/90 p-1" />
                  )}
                </div>

                <div className="my-auto py-12 space-y-6">
                  <div className="inline-block px-3 py-1 rounded bg-white/15 backdrop-blur text-xs font-bold tracking-widest uppercase">
                    {cover.tagline}
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-black leading-tight tracking-tight drop-shadow">
                    {config.bookTitle}
                  </h1>
                  <p className="text-lg text-white/90 font-medium max-w-xl leading-relaxed">
                    {config.bookSubtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-4">
                    <span className="px-4 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold">
                      ✓ 50% English | 50% हिन्दी Split Pages
                    </span>
                    <span className="px-4 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold">
                      ✓ Clickable Chapter Index
                    </span>
                    <span className="px-4 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold">
                      ✓ {chapters.length} Complete Chapters
                    </span>
                  </div>
                </div>

                <div className="border-t border-white/25 pt-5 flex items-center justify-between text-sm">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-white/70">Published By</div>
                    <div className="font-extrabold text-lg">{config.authorName}</div>
                  </div>
                  <div className="text-right text-xs text-white/80 max-w-xs">
                    {cover.bottomNote}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Banners after cover */}
        <div className="px-5">
          {getBannersAt('after-cover').map((b) => (
            <PromoBannerCard key={b.id} banner={b} />
          ))}
        </div>

        {/* 2. CLICKABLE TABLE OF CONTENTS (INDEX) */}
        {config.showIndex && (
          <section id="ebook-index" className="ebook-index-page p-7">
            <div
              className="rounded-2xl p-5 text-white shadow-md mb-6 flex items-center justify-between"
              style={{ background: theme.chapterBg }}
            >
              <div>
                <div className="text-[11px] uppercase tracking-widest opacity-80 font-bold">
                  Clickable Interactive Index — Click any chapter to jump directly
                </div>
                <h2 className="text-2xl font-black mt-0.5">{config.indexTitle}</h2>
              </div>
              <span
                className="px-3 py-1 rounded-full text-xs font-black"
                style={{ background: theme.accentColor, color: '#111827' }}
              >
                {chapters.length} Chapters
              </span>
            </div>

            {chapters.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-300 rounded-xl text-slate-500">
                Upload English & Hindi .docx chapters from the left sidebar to auto-build the Clickable Index.
              </div>
            ) : (
              <div className="space-y-2.5">
                {chapters.map((ch, idx) => (
                  <a
                    key={ch.id}
                    href={`#chapter-${idx + 1}`}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition group"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-white shrink-0 shadow-sm"
                        style={{ background: theme.chapterBg }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="font-extrabold text-sm text-slate-900 group-hover:text-indigo-700">
                          {ch.titleEn}
                        </div>
                        <div className="text-xs font-semibold text-slate-600">{ch.titleHi}</div>
                      </div>
                    </div>
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ background: theme.topicBg, color: theme.topicColor }}
                    >
                      Open Chapter →
                    </span>
                  </a>
                ))}
              </div>
            )}

            <div className="mt-6">
              {getBannersAt('after-index').map((b) => (
                <PromoBannerCard key={b.id} banner={b} />
              ))}
            </div>
          </section>
        )}

        {/* 3. BILINGUAL CHAPTERS (50% ENGLISH LEFT | 50% HINDI RIGHT) */}
        {chapters.map((ch, chIdx) => (
          <section
            key={ch.id}
            id={`chapter-${chIdx + 1}`}
            className="ebook-page-break px-4 py-5 print:px-2 print:py-2"
          >
            {/* Chapter Header Banner */}
            <div
              className="rounded-xl px-4 py-3 text-white shadow-sm mb-3 flex items-center justify-between"
              style={{ background: theme.chapterBg }}
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                  CHAPTER {String(chIdx + 1).padStart(2, '0')}
                </div>
                <h2 className="text-lg font-black leading-tight">
                  {ch.titleEn} <span className="opacity-70 mx-1">|</span> {ch.titleHi}
                </h2>
              </div>
              {config.showIndex && (
                <a
                  href="#ebook-index"
                  className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white shrink-0"
                >
                  ↑ Index
                </a>
              )}
            </div>

            {/* Split Column Header Bar */}
            <div
              className="grid grid-cols-2 rounded-t-lg overflow-hidden border text-[11px] font-extrabold uppercase tracking-wider"
              style={{ borderColor: theme.dividerColor }}
            >
              <div
                className="px-3 py-1.5 text-center border-r"
                style={{
                  background: theme.formulaBg,
                  color: theme.chapterBg,
                  borderColor: theme.dividerColor
                }}
              >
                {config.enHeaderLabel}
              </div>
              <div
                className="px-3 py-1.5 text-center"
                style={{
                  background: theme.topicBg,
                  color: theme.topicColor
                }}
              >
                {config.hiHeaderLabel}
              </div>
            </div>

            {/* Content Area: Synced Rows OR Free 2-Col Flow */}
            {config.layoutMode === 'synced' ? (
              <div
                className="border-x border-b rounded-b-lg divide-y"
                style={{ borderColor: theme.dividerColor }}
              >
                {ch.rows.map((row, rIdx) => (
                  <div
                    key={row.id}
                    className="bilingual-row grid grid-cols-2 relative group/row"
                    style={{ borderColor: `${theme.dividerColor}66` }}
                  >
                    {/* Left Half: English */}
                    <div
                      className="bilingual-cell p-2 border-r break-words overflow-hidden"
                      style={{ borderColor: theme.dividerColor }}
                    >
                      <StyledBlock
                        block={row.en}
                        theme={theme}
                        editMode={editMode}
                        onEdit={() => openEditor(ch.id, row.id, 'en', row.en)}
                        onQuickResizeImg={(pct) => quickResizeBlockImage(ch.id, row.id, 'en', pct)}
                      />
                    </div>

                    {/* Right Half: Hindi */}
                    <div className="bilingual-cell p-2 break-words overflow-hidden">
                      <StyledBlock
                        block={row.hi}
                        theme={theme}
                        editMode={editMode}
                        onEdit={() => openEditor(ch.id, row.id, 'hi', row.hi)}
                        onQuickResizeImg={(pct) => quickResizeBlockImage(ch.id, row.id, 'hi', pct)}
                      />
                    </div>

                    {/* Row Edit Toolbar (only in Edit Mode, hidden in PDF) */}
                    {editMode && (
                      <div className="no-print opacity-0 group-hover/row:opacity-100 absolute right-1 bottom-1 flex items-center gap-0.5 bg-white/95 border border-slate-300 rounded-md px-1 py-0.5 shadow-sm z-20">
                        <button
                          type="button"
                          onClick={() => addRowToChapter(ch.id, rIdx)}
                          className="p-0.5 text-emerald-600 hover:bg-emerald-50 rounded"
                          title="Add Row Below"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(ch.id, rIdx, -1)}
                          className="p-0.5 text-slate-600 hover:bg-slate-100 rounded"
                          title="Move Row Up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(ch.id, rIdx, 1)}
                          className="p-0.5 text-slate-600 hover:bg-slate-100 rounded"
                          title="Move Row Down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRow(ch.id, row.id)}
                          className="p-0.5 text-red-600 hover:bg-red-50 rounded"
                          title="Delete Row"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="grid grid-cols-2 border-x border-b rounded-b-lg"
                style={{ borderColor: theme.dividerColor }}
              >
                <div className="p-2.5 border-r space-y-1.5" style={{ borderColor: theme.dividerColor }}>
                  {ch.rows
                    .filter((r) => r.en)
                    .map((r) => (
                      <div key={r.id} className="bilingual-row bilingual-cell">
                        <StyledBlock
                          block={r.en}
                          theme={theme}
                          editMode={editMode}
                          onEdit={() => openEditor(ch.id, r.id, 'en', r.en)}
                          onQuickResizeImg={(pct) => quickResizeBlockImage(ch.id, r.id, 'en', pct)}
                        />
                      </div>
                    ))}
                </div>
                <div className="p-2.5 space-y-1.5">
                  {ch.rows
                    .filter((r) => r.hi)
                    .map((r) => (
                      <div key={r.id} className="bilingual-row bilingual-cell">
                        <StyledBlock
                          block={r.hi}
                          theme={theme}
                          editMode={editMode}
                          onEdit={() => openEditor(ch.id, r.id, 'hi', r.hi)}
                          onQuickResizeImg={(pct) => quickResizeBlockImage(ch.id, r.id, 'hi', pct)}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}

            {getBannersAt(`after-chapter:${ch.id}`).map((b) => (
              <PromoBannerCard key={b.id} banner={b} />
            ))}
          </section>
        ))}

        <div className="px-5 pb-4">
          {getBannersAt('end').map((b) => (
            <PromoBannerCard key={b.id} banner={b} />
          ))}
        </div>

        {/* Screen Footer Preview */}
        {footer.enabled && (
          <div
            className="no-print px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ background: theme.footerBg, color: theme.footerText }}
          >
            <span className="font-semibold">{footer.promoText}</span>
            <div className="flex items-center gap-4 font-bold">
              {footer.telegramEnabled && (
                <a href={footer.telegramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-300 hover:underline">
                  <Send className="w-3.5 h-3.5" /> {footer.telegramLabel}
                </a>
              )}
              {footer.appEnabled && (
                <a href={footer.appUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                  <Smartphone className="w-3.5 h-3.5" /> {footer.appLabel}
                </a>
              )}
              {footer.youtubeEnabled && (
                <a href={footer.youtubeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-rose-300 hover:underline">
                  <Youtube className="w-3.5 h-3.5" /> {footer.youtubeLabel}
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Inline Block Editor Modal with Per-Image Resizer */}
      {editingCell && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h3 className="font-bold text-sm text-slate-900">
                Edit {editingCell.side === 'en' ? 'English (Left Half)' : 'Hindi (Right Half)'} Block
              </h3>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Block Style:</span>
              {['topic', 'pointer', 'formula', 'question', 'solution', 'text'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setEditingCell((p) => ({ ...p, type: t }))}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${
                    editingCell.type === t
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Per-Image Size Controls (shown automatically if block has an image) */}
            {editorHasDiagram && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Image Size Control: {editorImgWidth ? `${editorImgWidth}%` : 'Smart Auto'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCell((p) => ({ ...p, html: updateImgWidthInHtml(p.html, null) }))
                    }
                    className="text-[11px] font-bold text-indigo-700 underline"
                  >
                    Reset to Smart Auto
                  </button>
                </div>
                <input
                  type="range"
                  min="15"
                  max="100"
                  step="5"
                  value={editorImgWidth || imgCfg.globalScale}
                  onChange={(e) =>
                    setEditingCell((p) => ({
                      ...p,
                      html: updateImgWidthInHtml(p.html, Number(e.target.value))
                    }))
                  }
                  className="w-full accent-indigo-600"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[25, 40, 60, 80, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        setEditingCell((p) => ({ ...p, html: updateImgWidthInHtml(p.html, pct) }))
                      }
                      className={`px-2 py-0.5 text-[11px] font-bold rounded border ${
                        editorImgWidth === pct
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Content (Supports HTML, Math tags, Symbols & Images):
              </label>
              <textarea
                rows={5}
                value={editingCell.html}
                onChange={(e) => setEditingCell((p) => ({ ...p, html: e.target.value }))}
                className="w-full p-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">Live Preview:</div>
              <div className="text-xs" dangerouslySetInnerHTML={{ __html: editingCell.html }} />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <ImagePlus className="w-4 h-4 text-indigo-600" /> Insert Image
                <input type="file" accept="image/*" onChange={insertImageIntoEditor} className="hidden" />
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="px-4 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
