# Bilingual E-Book Studio (EN | हिन्दी Split-Page PDF Builder)

Convert multiple **Microsoft Word (`.docx`)** files or **Google Docs links** into a colorful, bilingual (50% English Left | 50% Hindi Right) E-Book PDF with clickable chapter indexing, OMML math equation support, embedded images, cover page designer, mid-book promotional banners, watermark, and clickable Telegram/App/YouTube footer links.

## Features
- **50/50 Bilingual Split Pages**: English on the left half, Hindi on the right half with smart anchor-based row alignment (`Q.` ↔ `प्रश्न.`, `Sol.` ↔ `हल.`, Topics, Formulas, Images).
- **Direct `.docx` Upload + Google Docs Link**: Built-in Vercel Serverless Function (`/api/fetch-doc`) fetches public Google Docs / Drive links directly without CORS errors.
- **Full Word Math (OMML) & Image Support**: Renders fractions, superscripts, roots, brackets, tables, and embedded diagrams with zero page-slicing or merging issues.
- **Clickable Chapter Index**: Auto-generated Table of Contents where clicking any chapter jumps straight to that chapter in the exported PDF.
- **Colorful Customization**: 6+ vibrant presets plus individual color pickers for Chapter Banners, Topics, Pointers, Questions, Solutions, Formulas, Dividers, and Footer.
- **Cover Page, Promotional Banners, Watermark & Clickable Footer**: Full-bleed cover image or built-in designer, unlimited clickable promo banners between chapters, adjustable watermark, and repeating Telegram/App/YouTube footer links.
- **Live Visual Editing**: Click any English or Hindi block to edit text, math, block style, or insert images before exporting.

## Deploy on GitHub + Vercel (3 Steps)
1. Push this folder to a new GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), import your GitHub repository.
3. Click **Deploy** (Vercel auto-detects Vite + `/api/fetch-doc.js` with zero configuration!).

## Exporting Crisp Vector PDF with Clickable Links
Click **Export PDF (Clickable)** → In Chrome/Edge Print dialog:
- Destination: **Save as PDF**
- Paper size: **A4**
- Margins: **Default** (or **None** for edge-to-edge)
- **Background graphics**: **CHECKED (ON)**
