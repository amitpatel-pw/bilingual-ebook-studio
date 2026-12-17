import React, { useState } from 'react';
import {
  Upload, Link2, Plus, Trash2, ArrowUp, ArrowDown,
  FileText, Loader2, CheckCircle2, AlertCircle
} from 'lucide-react';
import { parseDocxArrayBuffer } from '../utils/docxParser';
import { alignBilingualBlocks } from '../utils/bilingualAligner';

export default function ChapterManager({ chapters, setChapters }) {
  const [enTitle, setEnTitle] = useState('');
  const [hiTitle, setHiTitle] = useState('');
  const [enFile, setEnFile] = useState(null);
  const [hiFile, setHiFile] = useState(null);
  const [enUrl, setEnUrl] = useState('');
  const [hiUrl, setHiUrl] = useState('');
  const [inputMode, setInputMode] = useState('file'); // 'file' | 'link'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function fetchDocFromLink(url) {
    const res = await fetch(`/api/fetch-doc?url=${encodeURIComponent(url.trim())}`);
    if (!res.ok) {
      let msg = `Failed to load document (${res.status})`;
      try {
        const j = await res.json();
        if (j.error) msg = j.error;
      } catch {}
      throw new Error(msg);
    }
    return await res.arrayBuffer();
  }

  async function handleAddChapter(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (inputMode === 'file' && !enFile && !hiFile) {
      setError('Please select at least one .docx file (English or Hindi).');
      return;
    }
    if (inputMode === 'link' && !enUrl.trim() && !hiUrl.trim()) {
      setError('Please paste at least one Google Docs or .docx link.');
      return;
    }

    setLoading(true);
    try {
      let enParsed = { title: enTitle || 'Chapter', blocks: [], stats: { mathBlocks: 0, imageBlocks: 0 } };
      let hiParsed = { title: hiTitle || 'अध्याय', blocks: [], stats: { mathBlocks: 0, imageBlocks: 0 } };

      if (inputMode === 'file') {
        if (enFile) {
          const buf = await enFile.arrayBuffer();
          enParsed = await parseDocxArrayBuffer(buf, enFile.name.replace(/\.docx$/i, ''));
        }
        if (hiFile) {
          const buf = await hiFile.arrayBuffer();
          hiParsed = await parseDocxArrayBuffer(buf, hiFile.name.replace(/\.docx$/i, ''));
        }
      } else {
        if (enUrl.trim()) {
          const buf = await fetchDocFromLink(enUrl);
          enParsed = await parseDocxArrayBuffer(buf, enTitle || 'English Chapter');
        }
        if (hiUrl.trim()) {
          const buf = await fetchDocFromLink(hiUrl);
          hiParsed = await parseDocxArrayBuffer(buf, hiTitle || 'हिन्दी अध्याय');
        }
      }

      const rows = alignBilingualBlocks(enParsed.blocks, hiParsed.blocks);
      const newChapter = {
        id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        titleEn: enTitle.trim() || enParsed.title || `Chapter ${chapters.length + 1}`,
        titleHi: hiTitle.trim() || hiParsed.title || `अध्याय ${chapters.length + 1}`,
        rows,
        enBlocks: enParsed.blocks,
        hiBlocks: hiParsed.blocks,
        stats: {
          rows: rows.length,
          math: (enParsed.stats?.mathBlocks || 0) + (hiParsed.stats?.mathBlocks || 0),
          images: (enParsed.stats?.imageBlocks || 0) + (hiParsed.stats?.imageBlocks || 0)
        }
      };

      setChapters((prev) => [...prev, newChapter]);
      setEnTitle('');
      setHiTitle('');
      setEnFile(null);
      setHiFile(null);
      setEnUrl('');
      setHiUrl('');
      setSuccess(`Added "${newChapter.titleEn}" (${rows.length} aligned rows, ${newChapter.stats.math} math blocks, ${newChapter.stats.images} images).`);
    } catch (err) {
      setError(err.message || 'Error parsing DOCX file.');
    } finally {
      setLoading(false);
    }
  }

  function moveChapter(idx, dir) {
    setChapters((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function deleteChapter(id) {
    setChapters((prev) => prev.filter((c) => c.id !== id));
  }

  function updateChapterTitle(id, field, val) {
    setChapters((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: val } : c)));
  }

  return (
    <div className="space-y-4">
      <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
            Add New Chapter (EN + HI)
          </h3>
          <div className="flex bg-white rounded-lg p-0.5 border border-indigo-200 text-xs">
            <button
              type="button"
              onClick={() => setInputMode('file')}
              className={`px-2 py-1 rounded-md font-medium flex items-center gap-1 ${
                inputMode === 'file' ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              <Upload className="w-3 h-3" /> .DOCX File
            </button>
            <button
              type="button"
              onClick={() => setInputMode('link')}
              className={`px-2 py-1 rounded-md font-medium flex items-center gap-1 ${
                inputMode === 'link' ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              <Link2 className="w-3 h-3" /> Doc Link
            </button>
          </div>
        </div>

        <form onSubmit={handleAddChapter} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="EN Title (optional auto)"
              value={enTitle}
              onChange={(e) => setEnTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              type="text"
              placeholder="HI Title (optional auto)"
              value={hiTitle}
              onChange={(e) => setHiTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {inputMode === 'file' ? (
            <div className="space-y-2">
              <label className="block bg-white border border-dashed border-indigo-300 rounded-lg p-2 cursor-pointer hover:bg-indigo-50/40">
                <span className="text-[11px] font-semibold text-indigo-700 block">
                  Left Half — English .docx
                </span>
                <input
                  type="file"
                  accept=".docx"
                  onChange={(e) => setEnFile(e.target.files?.[0] || null)}
                  className="text-[11px] text-slate-600 mt-1 w-full"
                />
              </label>
              <label className="block bg-white border border-dashed border-orange-300 rounded-lg p-2 cursor-pointer hover:bg-orange-50/40">
                <span className="text-[11px] font-semibold text-orange-700 block">
                  Right Half — Hindi .docx
                </span>
                <input
                  type="file"
                  accept=".docx"
                  onChange={(e) => setHiFile(e.target.files?.[0] || null)}
                  className="text-[11px] text-slate-600 mt-1 w-full"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="url"
                placeholder="English Google Doc or .docx URL"
                value={enUrl}
                onChange={(e) => setEnUrl(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <input
                type="url"
                placeholder="Hindi Google Doc or .docx URL"
                value={hiUrl}
                onChange={(e) => setHiUrl(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
              />
              <p className="text-[10px] text-slate-500">
                Google Docs link must be set to "Anyone with the link can view".
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-1.5 text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            {loading ? 'Parsing Math, Images & Aligning...' : 'Parse & Add Chapter to E-Book'}
          </button>
        </form>
      </div>

      {/* Existing Chapters List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Chapters in E-Book ({chapters.length})
          </h3>
        </div>

        {chapters.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-xs text-slate-500">
            <FileText className="w-6 h-6 mx-auto mb-1.5 text-slate-400" />
            No chapters added yet. Upload English & Hindi .docx files above!
          </div>
        ) : (
          chapters.map((ch, idx) => (
            <div key={ch.id} className="bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                  CH {idx + 1}
                </span>
                <span className="text-[10px] text-slate-500 flex-1 truncate">
                  {ch.rows.length} rows • {ch.stats?.math || 0} math • {ch.stats?.images || 0} imgs
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveChapter(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-slate-500 hover:text-indigo-600 disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChapter(idx, 1)}
                    disabled={idx === chapters.length - 1}
                    className="p-1 text-slate-500 hover:text-indigo-600 disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteChapter(ch.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                    title="Delete Chapter"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={ch.titleEn}
                  onChange={(e) => updateChapterTitle(ch.id, 'titleEn', e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-md focus:border-indigo-500 outline-none"
                  placeholder="English Chapter Title"
                />
                <input
                  type="text"
                  value={ch.titleHi}
                  onChange={(e) => updateChapterTitle(ch.id, 'titleHi', e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-md focus:border-orange-500 outline-none"
                  placeholder="Hindi Chapter Title"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
