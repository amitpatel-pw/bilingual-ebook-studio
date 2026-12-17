import React, { useState } from 'react';
import {
  Printer, Download, Upload, Edit3, Eye, Sparkles, BookOpen
} from 'lucide-react';
import DesignSidebar from './components/DesignSidebar';
import EbookPreview from './components/EbookPreview';
import { DEFAULT_CONFIG } from './utils/themes';

const SAMPLE_CHAPTER = {
  id: 'ch_sample_algebra',
  titleEn: 'ALGEBRA — Algebraic Identities & Tricks',
  titleHi: 'बीजगणित — सर्वसमिकाएँ एवं ट्रिक्स',
  stats: { rows: 6, math: 6, images: 0 },
  rows: [
    {
      id: 'demo_1',
      en: { id: 'e1', type: 'topic', html: 'Algebraic Identities and Formulae', plain: 'Algebraic Identities and Formulae' },
      hi: { id: 'h1', type: 'topic', html: 'बीजगणितीय सर्वसमिकाएँ और सूत्र', plain: 'बीजगणितीय सर्वसमिकाएँ और सूत्र' }
    },
    {
      id: 'demo_2',
      en: {
        id: 'e2',
        type: 'formula',
        html: '<span class="math-expr">a<sup class="math-sup">2</sup> − b<sup class="math-sup">2</sup> = (a + b)(a − b)</span>',
        plain: 'a^2 - b^2 = (a+b)(a-b)'
      },
      hi: {
        id: 'h2',
        type: 'formula',
        html: '<span class="math-expr">a<sup class="math-sup">2</sup> − b<sup class="math-sup">2</sup> = (a + b)(a − b)</span>',
        plain: 'a^2 - b^2 = (a+b)(a-b)'
      }
    },
    {
      id: 'demo_3',
      en: {
        id: 'e3',
        type: 'pointer',
        html: 'If <span class="math-expr">x<sup class="math-sup">2</sup> + y<sup class="math-sup">2</sup> + z<sup class="math-sup">2</sup> = 0</span>, then <span class="math-expr">x = y = z = 0</span> (real numbers).',
        plain: 'If x^2+y^2+z^2=0, then x=y=z=0'
      },
      hi: {
        id: 'h3',
        type: 'pointer',
        html: 'यदि <span class="math-expr">x<sup class="math-sup">2</sup> + y<sup class="math-sup">2</sup> + z<sup class="math-sup">2</sup> = 0</span>, तो <span class="math-expr">x = y = z = 0</span> (वास्तविक संख्याएँ)।',
        plain: 'यदि x^2+y^2+z^2=0, तो x=y=z=0'
      }
    },
    {
      id: 'demo_4',
      en: {
        id: 'e4',
        type: 'question',
        html: 'Q. If <span class="math-expr">(a−18)<sup class="math-sup">2</sup> + (b−12)<sup class="math-sup">2</sup> + (c−6)<sup class="math-sup">2</sup> = 0</span>, find <span class="math-expr">a + b + c</span>.',
        plain: 'Q. If (a-18)^2+(b-12)^2+(c-6)^2=0, find a+b+c.'
      },
      hi: {
        id: 'h4',
        type: 'question',
        html: 'प्रश्न. यदि <span class="math-expr">(a−18)<sup class="math-sup">2</sup> + (b−12)<sup class="math-sup">2</sup> + (c−6)<sup class="math-sup">2</sup> = 0</span> है, तो <span class="math-expr">a + b + c</span> का मान ज्ञात कीजिए।',
        plain: 'प्रश्न. यदि (a-18)^2+(b-12)^2+(c-6)^2=0 है, तो a+b+c का मान ज्ञात कीजिए।'
      }
    },
    {
      id: 'demo_5',
      en: {
        id: 'e5',
        type: 'solution',
        html: 'Sol. <span class="math-expr">a = 18, b = 12, c = 6 ⇒ a + b + c = 18 + 12 + 6 = <strong>36</strong></span>.',
        plain: 'Sol. a=18, b=12, c=6 => a+b+c = 36.'
      },
      hi: {
        id: 'h5',
        type: 'solution',
        html: 'हल. <span class="math-expr">a = 18, b = 12, c = 6 ⇒ a + b + c = 18 + 12 + 6 = <strong>36</strong></span>.',
        plain: 'हल. a=18, b=12, c=6 => a+b+c = 36.'
      }
    },
    {
      id: 'demo_6',
      en: {
        id: 'e6',
        type: 'formula',
        html: 'If <span class="math-expr">x + <span class="math-frac"><span class="math-num">1</span><span class="math-den">x</span></span> = k</span>, then <span class="math-expr">x − <span class="math-frac"><span class="math-num">1</span><span class="math-den">x</span></span> = ±<span class="math-rad"><span class="math-rad-sym">√</span><span class="math-rad-body">k<sup class="math-sup">2</sup> − 4</span></span></span>',
        plain: 'If x + 1/x = k, then x - 1/x = ±√(k^2 - 4)'
      },
      hi: {
        id: 'h6',
        type: 'formula',
        html: 'यदि <span class="math-expr">x + <span class="math-frac"><span class="math-num">1</span><span class="math-den">x</span></span> = k</span>, तो <span class="math-expr">x − <span class="math-frac"><span class="math-num">1</span><span class="math-den">x</span></span> = ±<span class="math-rad"><span class="math-rad-sym">√</span><span class="math-rad-body">k<sup class="math-sup">2</sup> − 4</span></span></span>',
        plain: 'यदि x + 1/x = k, तो x - 1/x = ±√(k^2 - 4)'
      }
    }
  ]
};

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [chapters, setChapters] = useState([SAMPLE_CHAPTER]);
  const [editMode, setEditMode] = useState(true);

  const handleExportPdf = () => {
    const prevMode = editMode;
    setEditMode(false);
    setTimeout(() => {
      window.print();
      setEditMode(prevMode);
    }, 150);
  };

  const handleSaveProject = () => {
    const payload = JSON.stringify({ config, chapters }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(config.bookTitle || 'bilingual-ebook').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadProject = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.config) setConfig(data.config);
        if (Array.isArray(data.chapters)) setChapters(data.chapters);
      } catch {
        alert('Invalid project JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Studio Header */}
      <header className="no-print h-14 bg-slate-900 text-white px-4 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-orange-500 flex items-center justify-center shadow">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-extrabold text-sm leading-tight flex items-center gap-1.5">
              Bilingual E-Book Studio
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 font-black">
                EN | हिन्दी
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              DOCX / Google Docs → Colorful Split-Page PDF with Clickable Index
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
              editMode
                ? 'bg-amber-400 text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {editMode ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {editMode ? 'Edit Mode: ON' : 'Preview Mode'}
          </button>

          <button
            type="button"
            onClick={handleSaveProject}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            title="Save Project JSON"
          >
            <Download className="w-3.5 h-3.5" /> Save
          </button>

          <label
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            title="Load Project JSON"
          >
            <Upload className="w-3.5 h-3.5" /> Load
            <input type="file" accept=".json" onChange={handleLoadProject} className="hidden" />
          </label>

          <button
            type="button"
            onClick={handleExportPdf}
            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md"
          >
            <Printer className="w-3.5 h-3.5" /> Export PDF (Clickable)
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row">
        <DesignSidebar
          config={config}
          setConfig={setConfig}
          chapters={chapters}
          setChapters={setChapters}
        />
        <EbookPreview
          config={config}
          chapters={chapters}
          setChapters={setChapters}
          editMode={editMode}
        />
      </div>
    </div>
  );
}
