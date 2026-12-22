import React, { useState } from 'react';
import {
  BookOpen, Palette, Image as ImageIcon, ShieldCheck, Plus, Trash2
} from 'lucide-react';
import ChapterManager from './ChapterManager';
import { COLOR_PRESETS } from '../utils/themes';

function ColorField({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
      <span className="text-slate-700 font-medium truncate">{label}</span>
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
        />
        <span className="text-[10px] font-mono text-slate-500 uppercase">{value}</span>
      </div>
    </label>
  );
}

function readImageAsDataUrl(file, cb) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

export default function DesignSidebar({ config, setConfig, chapters, setChapters }) {
  const [tab, setTab] = useState('chapters'); // 'chapters' | 'colors' | 'cover' | 'footer'

  const updateConfig = (patch) => setConfig((prev) => ({ ...prev, ...patch }));
  const updateTheme = (patch) =>
    setConfig((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  const updateCover = (patch) =>
    setConfig((prev) => ({ ...prev, cover: { ...prev.cover, ...patch } }));
  const updateWatermark = (patch) =>
    setConfig((prev) => ({ ...prev, watermark: { ...prev.watermark, ...patch } }));
  const updateFooter = (patch) =>
    setConfig((prev) => ({ ...prev, footer: { ...prev.footer, ...patch } }));
  const updateImageSettings = (patch) =>
    setConfig((prev) => ({
      ...prev,
      imageSettings: { ...(prev.imageSettings || { smartResize: true, globalScale: 85, maxHeightPx: 260, alignment: 'center' }), ...patch }
    }));
  const imgCfg = config.imageSettings || { smartResize: true, globalScale: 85, maxHeightPx: 260, alignment: 'center' };

  const addBanner = () => {
    const newBanner = {
      id: `banner_${Date.now()}`,
      enabled: true,
      position: chapters.length ? `after-chapter:${chapters[0].id}` : 'after-index',
      mode: 'card',
      image: '',
      title: '🔥 Special Exam Batch — Flat 50% OFF!',
      subtitle: 'Download our App & Join Telegram for Daily Free Quizzes & PDFs',
      ctaText: 'Join Now →',
      ctaUrl: 'https://t.me/yourchannel',
      bgStart: '#0ea5e9',
      bgEnd: '#6366f1'
    };
    setConfig((prev) => ({ ...prev, banners: [...prev.banners, newBanner] }));
  };

  const updateBanner = (id, patch) => {
    setConfig((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === id ? { ...b, ...patch } : b))
    }));
  };

  const deleteBanner = (id) => {
    setConfig((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== id)
    }));
  };

  const tabs = [
    { id: 'chapters', label: 'Chapters', icon: BookOpen },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'cover', label: 'Cover & Ads', icon: ImageIcon },
    { id: 'footer', label: 'WM & Footer', icon: ShieldCheck }
  ];

  return (
    <aside className="no-print w-full lg:w-[370px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-[calc(100vh-56px)] sticky top-14">
      {/* Tabs */}
      <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50 p-1 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {tab === 'chapters' && (
          <>
            <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <label className="text-[11px] font-bold uppercase text-slate-600 block">
                E-Book Layout & Index
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => updateConfig({ layoutMode: 'synced' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg border ${
                    config.layoutMode === 'synced'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Smart Synced Rows
                </button>
                <button
                  type="button"
                  onClick={() => updateConfig({ layoutMode: 'flow' })}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-lg border ${
                    config.layoutMode === 'flow'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Free 2-Col Flow
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
                <input
                  type="checkbox"
                  checked={config.showIndex}
                  onChange={(e) => updateConfig({ showIndex: e.target.checked })}
                  className="rounded text-indigo-600"
                />
                Include Clickable Table of Contents (Index)
              </label>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <input
                  type="text"
                  value={config.enHeaderLabel}
                  onChange={(e) => updateConfig({ enHeaderLabel: e.target.value })}
                  className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md"
                  placeholder="Left Header"
                />
                <input
                  type="text"
                  value={config.hiHeaderLabel}
                  onChange={(e) => updateConfig({ hiHeaderLabel: e.target.value })}
                  className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md"
                  placeholder="Right Header"
                />
              </div>
            </div>

            <ChapterManager chapters={chapters} setChapters={setChapters} />
          </>
        )}

        {tab === 'colors' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Colorful E-Book Presets
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateConfig({ theme: { ...preset } })}
                    className={`p-2 rounded-xl border text-left transition ${
                      config.theme.id === preset.id
                        ? 'border-indigo-600 ring-2 ring-indigo-200 bg-indigo-50/40'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      <span className="w-4 h-4 rounded-full" style={{ background: preset.chapterBg }} />
                      <span className="w-4 h-4 rounded-full" style={{ background: preset.topicColor }} />
                      <span className="w-4 h-4 rounded-full" style={{ background: preset.pointerColor }} />
                      <span className="w-4 h-4 rounded-full" style={{ background: preset.solutionColor }} />
                    </div>
                    <div className="text-[11px] font-bold text-slate-800 leading-tight">{preset.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Custom Element Colors
              </h3>
              <ColorField label="Chapter Banner Bg" value={config.theme.chapterBg} onChange={(v) => updateTheme({ chapterBg: v, id: 'custom' })} />
              <ColorField label="Topic Heading Color" value={config.theme.topicColor} onChange={(v) => updateTheme({ topicColor: v, id: 'custom' })} />
              <ColorField label="Topic Highlight Bg" value={config.theme.topicBg} onChange={(v) => updateTheme({ topicBg: v, id: 'custom' })} />
              <ColorField label="Pointers / Bullets Color" value={config.theme.pointerColor} onChange={(v) => updateTheme({ pointerColor: v, id: 'custom' })} />
              <ColorField label="Question (Q./प्रश्न.) Color" value={config.theme.questionColor} onChange={(v) => updateTheme({ questionColor: v, id: 'custom' })} />
              <ColorField label="Question Box Bg" value={config.theme.questionBg} onChange={(v) => updateTheme({ questionBg: v, id: 'custom' })} />
              <ColorField label="Solution (Sol./हल.) Color" value={config.theme.solutionColor} onChange={(v) => updateTheme({ solutionColor: v, id: 'custom' })} />
              <ColorField label="Solution Box Bg" value={config.theme.solutionBg} onChange={(v) => updateTheme({ solutionBg: v, id: 'custom' })} />
              <ColorField label="Formula Border Color" value={config.theme.formulaBorder} onChange={(v) => updateTheme({ formulaBorder: v, id: 'custom' })} />
              <ColorField label="Formula Box Bg" value={config.theme.formulaBg} onChange={(v) => updateTheme({ formulaBg: v, id: 'custom' })} />
              <ColorField label="Center Split Divider" value={config.theme.dividerColor} onChange={(v) => updateTheme({ dividerColor: v, id: 'custom' })} />
              <ColorField label="Footer Bar Bg" value={config.theme.footerBg} onChange={(v) => updateTheme({ footerBg: v, id: 'custom' })} />
              <ColorField label="Accent Highlight" value={config.theme.accentColor} onChange={(v) => updateTheme({ accentColor: v, id: 'custom' })} />
            </div>

            <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <h3 className="text-xs font-bold uppercase text-slate-600">Typography</h3>
              <label className="block text-xs text-slate-700">
                Font Size: <strong>{config.fontSize}px</strong>
                <input
                  type="range"
                  min="9"
                  max="15"
                  step="0.5"
                  value={config.fontSize}
                  onChange={(e) => updateConfig({ fontSize: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>
              <label className="block text-xs text-slate-700">
                Line Spacing: <strong>{config.lineHeight}</strong>
                <input
                  type="range"
                  min="1.2"
                  max="1.9"
                  step="0.05"
                  value={config.lineHeight}
                  onChange={(e) => updateConfig({ lineHeight: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>
            </div>
            <div className="space-y-2.5 bg-indigo-50/70 p-3 rounded-xl border border-indigo-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-indigo-900">
                  Smart Image Resizer
                </h3>
                <label className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={imgCfg.smartResize}
                    onChange={(e) => updateImageSettings({ smartResize: e.target.checked })}
                    className="rounded text-indigo-600"
                  />
                  Auto-Fit
                </label>
              </div>
              <p className="text-[10px] text-indigo-700 leading-snug">
                {imgCfg.smartResize
                  ? 'Smart Auto-Fit ON: Automatically adjusts each diagram/image size based on aspect ratio, text length & 50% column width.'
                  : 'Manual Scale Mode: Uses the global percentage below (or your per-image custom width).'}
              </p>

              <label className="block text-xs text-slate-700">
                Global Image Width: <strong>{imgCfg.globalScale}%</strong>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={imgCfg.globalScale}
                  onChange={(e) => updateImageSettings({ globalScale: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="block text-xs text-slate-700">
                Smart Max Height Cap: <strong>{imgCfg.maxHeightPx}px</strong>
                <input
                  type="range"
                  min="100"
                  max="420"
                  step="10"
                  value={imgCfg.maxHeightPx}
                  onChange={(e) => updateImageSettings({ maxHeightPx: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>

              <div>
                <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Image Alignment
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {['left', 'center', 'right'].map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => updateImageSettings({ alignment: al })}
                      className={`py-1 text-[11px] font-semibold capitalize rounded-md border ${
                        imgCfg.alignment === al
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {tab === 'cover' && (
          <div className="space-y-4">
            {/* Cover Page Settings */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-slate-700">Cover Page</h3>
                <label className="flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={config.cover.enabled}
                    onChange={(e) => updateCover({ enabled: e.target.checked })}
                  />
                  Show
                </label>
              </div>

              {config.cover.enabled && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCover({ mode: 'designer' })}
                      className={`py-1.5 text-xs font-semibold rounded-lg border ${
                        config.cover.mode === 'designer'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Built-in Designer
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCover({ mode: 'image' })}
                      className={`py-1.5 text-xs font-semibold rounded-lg border ${
                        config.cover.mode === 'image'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Upload Cover Image
                    </button>
                  </div>

                  {config.cover.mode === 'image' ? (
                    <div className="space-y-1.5">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          readImageAsDataUrl(e.target.files?.[0], (url) =>
                            updateCover({ customImage: url })
                          )
                        }
                        className="text-xs w-full"
                      />
                      {config.cover.customImage && (
                        <button
                          type="button"
                          onClick={() => updateCover({ customImage: '' })}
                          className="text-[11px] text-red-600 underline"
                        >
                          Remove Cover Image
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={config.bookTitle}
                        onChange={(e) => updateConfig({ bookTitle: e.target.value })}
                        placeholder="Book Title"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={config.bookSubtitle}
                        onChange={(e) => updateConfig({ bookSubtitle: e.target.value })}
                        placeholder="Subtitle"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={config.authorName}
                          onChange={(e) => updateConfig({ authorName: e.target.value })}
                          placeholder="Author / Brand"
                          className="px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                        <input
                          type="text"
                          value={config.editionBadge}
                          onChange={(e) => updateConfig({ editionBadge: e.target.value })}
                          placeholder="Edition Badge"
                          className="px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                      <input
                        type="text"
                        value={config.cover.tagline}
                        onChange={(e) => updateCover({ tagline: e.target.value })}
                        placeholder="Exam Tagline (SSC • Railway...)"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <ColorField label="Gradient 1" value={config.cover.bgStart} onChange={(v) => updateCover({ bgStart: v })} />
                        <ColorField label="Gradient 2" value={config.cover.bgEnd} onChange={(v) => updateCover({ bgEnd: v })} />
                      </div>
                      <label className="block text-[11px] text-slate-600">
                        Optional Brand Logo:
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            readImageAsDataUrl(e.target.files?.[0], (url) =>
                              updateCover({ logoImage: url })
                            )
                          }
                          className="text-xs w-full mt-1"
                        />
                      </label>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Promotional Banners */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-slate-700">
                  Promotional Banners ({config.banners.length})
                </h3>
                <button
                  type="button"
                  onClick={addBanner}
                  className="px-2.5 py-1 bg-indigo-600 text-white text-[11px] font-bold rounded-lg flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Banner
                </button>
              </div>

              {config.banners.map((b, idx) => (
                <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <input
                        type="checkbox"
                        checked={b.enabled}
                        onChange={(e) => updateBanner(b.id, { enabled: e.target.checked })}
                      />
                      Banner #{idx + 1}
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteBanner(b.id)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <select
                    value={b.position}
                    onChange={(e) => updateBanner(b.id, { position: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="after-cover">After Cover Page</option>
                    <option value="after-index">After Index Page</option>
                    {chapters.map((ch, i) => (
                      <option key={ch.id} value={`after-chapter:${ch.id}`}>
                        After Chapter {i + 1}: {ch.titleEn}
                      </option>
                    ))}
                    <option value="end">End of E-Book</option>
                  </select>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateBanner(b.id, { mode: 'card' })}
                      className={`py-1 text-[11px] font-semibold rounded border ${
                        b.mode === 'card' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      Text Promo Card
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBanner(b.id, { mode: 'image' })}
                      className={`py-1 text-[11px] font-semibold rounded border ${
                        b.mode === 'image' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      Upload Ad Image
                    </button>
                  </div>

                  {b.mode === 'image' ? (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        readImageAsDataUrl(e.target.files?.[0], (url) =>
                          updateBanner(b.id, { image: url })
                        )
                      }
                      className="text-xs w-full"
                    />
                  ) : (
                    <>
                      <input
                        type="text"
                        value={b.title}
                        onChange={(e) => updateBanner(b.id, { title: e.target.value })}
                        placeholder="Banner Headline"
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        value={b.subtitle}
                        onChange={(e) => updateBanner(b.id, { subtitle: e.target.value })}
                        placeholder="Banner Subtext"
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        value={b.ctaText}
                        onChange={(e) => updateBanner(b.id, { ctaText: e.target.value })}
                        placeholder="Button Text"
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                      />
                    </>
                  )}
                  <input
                    type="url"
                    value={b.ctaUrl}
                    onChange={(e) => updateBanner(b.id, { ctaUrl: e.target.value })}
                    placeholder="Clickable Redirect URL (https://...)"
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'footer' && (
          <div className="space-y-4">
            {/* Watermark */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-slate-700">Page Watermark</h3>
                <label className="flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={config.watermark.enabled}
                    onChange={(e) => updateWatermark({ enabled: e.target.checked })}
                  />
                  Enable
                </label>
              </div>
              {config.watermark.enabled && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateWatermark({ type: 'text' })}
                      className={`py-1 text-xs font-semibold rounded border ${
                        config.watermark.type === 'text' ? 'bg-indigo-600 text-white' : 'bg-white'
                      }`}
                    >
                      Text Watermark
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWatermark({ type: 'image' })}
                      className={`py-1 text-xs font-semibold rounded border ${
                        config.watermark.type === 'image' ? 'bg-indigo-600 text-white' : 'bg-white'
                      }`}
                    >
                      Logo Image
                    </button>
                  </div>
                  {config.watermark.type === 'text' ? (
                    <>
                      <input
                        type="text"
                        value={config.watermark.text}
                        onChange={(e) => updateWatermark({ text: e.target.value })}
                        placeholder="Watermark Text"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                      <ColorField label="Watermark Color" value={config.watermark.color} onChange={(v) => updateWatermark({ color: v })} />
                    </>
                  ) : (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        readImageAsDataUrl(e.target.files?.[0], (url) =>
                          updateWatermark({ image: url })
                        )
                      }
                      className="text-xs w-full"
                    />
                  )}
                  <label className="block text-xs text-slate-700">
                    Opacity: <strong>{Math.round(config.watermark.opacity * 100)}%</strong>
                    <input
                      type="range"
                      min="0.03"
                      max="0.35"
                      step="0.01"
                      value={config.watermark.opacity}
                      onChange={(e) => updateWatermark({ opacity: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </label>
                  <label className="block text-xs text-slate-700">
                    Angle: <strong>{config.watermark.angle}°</strong>
                    <input
                      type="range"
                      min="-60"
                      max="60"
                      step="2"
                      value={config.watermark.angle}
                      onChange={(e) => updateWatermark({ angle: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </label>
                </>
              )}
            </div>

            {/* Footer Links */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-slate-700">
                  Every-Page Promo Footer
                </h3>
                <label className="flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={config.footer.enabled}
                    onChange={(e) => updateFooter({ enabled: e.target.checked })}
                  />
                  Enable
                </label>
              </div>
              {config.footer.enabled && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={config.footer.promoText}
                    onChange={(e) => updateFooter({ promoText: e.target.value })}
                    placeholder="Footer Promo Line"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />

                  {/* Telegram */}
                  <div className="bg-white p-2 rounded-lg border border-slate-200 space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
                      <input
                        type="checkbox"
                        checked={config.footer.telegramEnabled}
                        onChange={(e) => updateFooter({ telegramEnabled: e.target.checked })}
                      />
                      Telegram Link
                    </label>
                    <input
                      type="text"
                      value={config.footer.telegramLabel}
                      onChange={(e) => updateFooter({ telegramLabel: e.target.value })}
                      placeholder="Label"
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                    <input
                      type="url"
                      value={config.footer.telegramUrl}
                      onChange={(e) => updateFooter({ telegramUrl: e.target.value })}
                      placeholder="https://t.me/..."
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                  </div>

                  {/* App */}
                  <div className="bg-white p-2 rounded-lg border border-slate-200 space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <input
                        type="checkbox"
                        checked={config.footer.appEnabled}
                        onChange={(e) => updateFooter({ appEnabled: e.target.checked })}
                      />
                      App / Website Link
                    </label>
                    <input
                      type="text"
                      value={config.footer.appLabel}
                      onChange={(e) => updateFooter({ appLabel: e.target.value })}
                      placeholder="Label"
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                    <input
                      type="url"
                      value={config.footer.appUrl}
                      onChange={(e) => updateFooter({ appUrl: e.target.value })}
                      placeholder="https://play.google.com/..."
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                  </div>

                  {/* YouTube */}
                  <div className="bg-white p-2 rounded-lg border border-slate-200 space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-red-700">
                      <input
                        type="checkbox"
                        checked={config.footer.youtubeEnabled}
                        onChange={(e) => updateFooter({ youtubeEnabled: e.target.checked })}
                      />
                      YouTube Channel Link
                    </label>
                    <input
                      type="text"
                      value={config.footer.youtubeLabel}
                      onChange={(e) => updateFooter({ youtubeLabel: e.target.value })}
                      placeholder="Label"
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                    <input
                      type="url"
                      value={config.footer.youtubeUrl}
                      onChange={(e) => updateFooter({ youtubeUrl: e.target.value })}
                      placeholder="https://youtube.com/@..."
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
