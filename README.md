<div align="center">

# PDF Ninja

**Merge, split, reorder, watermark, and number PDF pages — 100% client-side.**

*Fusionnez, decoupez, reorganisez, filigranez et numerotez des pages PDF — 100% cote client.*

[English](#english) | [Francais](#francais)

</div>

---

## English

### What is PDF Ninja?

PDF Ninja is a full-featured PDF manipulation toolkit that runs entirely in your browser. Merge multiple PDFs, split by page ranges, reorder pages with drag-and-drop, add watermarks, insert page numbers, and export — all without uploading files to any server.

### Features

- **Merge PDFs** — Combine multiple PDF files into one with drag-and-drop ordering
- **Split by Range** — Extract specific pages or ranges into separate files
- **Page Reordering** — Drag-and-drop page thumbnails to rearrange
- **Watermarks** — Add text watermarks with customizable font, size, position, and opacity
- **Page Numbering** — Insert page numbers with flexible formatting and positioning
- **Page Thumbnails** — Visual grid of all pages for easy navigation
- **Before/After Preview** — Toggle to compare original vs. modified pages
- **Undo/Redo** — Full history support for all operations
- **Drag & Drop Upload** — Drop PDFs anywhere on the page
- **ZIP Export** — Download split results as a single archive
- **Dark / Light Mode** — Theme toggle
- **Bilingual UI** — Full English & French interface

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | Tailwind CSS 4 + shadcn/ui + Radix UI |
| State | Zustand |
| PDF Engine | pdf-lib (manipulation) + pdfjs-dist (rendering) |
| Drag & Drop | dnd-kit |
| Archive | JSZip + FileSaver |
| i18n | next-intl |

### Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Francais

### Qu'est-ce que PDF Ninja ?

PDF Ninja est une boite a outils PDF complete qui fonctionne entierement dans votre navigateur. Fusionnez plusieurs PDF, decoupez par plages de pages, reorganisez par glisser-deposer, ajoutez des filigranes, inserez des numeros de page, et exportez — le tout sans envoyer de fichiers a un serveur.

### Fonctionnalites

- **Fusion de PDF** — Combinez plusieurs fichiers PDF avec un ordre par glisser-deposer
- **Decoupage par Plage** — Extrayez des pages ou plages specifiques en fichiers separes
- **Reorganisation de Pages** — Glissez-deposez les miniatures pour rearanger
- **Filigranes** — Ajoutez des filigranes texte avec police, taille, position et opacite configurables
- **Numerotation de Pages** — Inserez des numeros de page avec formatage et positionnement flexibles
- **Miniatures de Pages** — Grille visuelle de toutes les pages pour une navigation facile
- **Apercu Avant/Apres** — Basculez pour comparer l'original et le modifie
- **Annuler/Retablir** — Historique complet pour toutes les operations
- **Upload Glisser-Deposer** — Deposez des PDF n'importe ou sur la page
- **Export ZIP** — Telechargez les resultats en une archive
- **Mode Sombre / Clair** — Bascule de theme
- **Interface Bilingue** — Anglais et francais complets

### Demarrage Rapide

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

---

<div align="center">

**Built with Next.js, TypeScript & Tailwind CSS**

</div>
