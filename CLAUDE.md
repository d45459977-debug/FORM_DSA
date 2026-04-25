# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Formulir brief proyek web untuk DigitalStudioAgency. Aplikasi Next.js client-side untuk mengumpulkan informasi proyek dari klien sebelum memulai development.

## Commands

```bash
# Development (dengan Turbopack untuk hot reload cepat)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint
```

## Architecture

### Tech Stack
- **Next.js 16** dengan App Router (bukan Pages Router)
- **TypeScript** dengan strict mode
- **Tailwind CSS v4** - menggunakan `@import "tailwindcss"` dan `@theme`
- **React Client Components** - `'use client'` untuk interaktivitas form
- **localStorage** - persistensi form data dan drafts

### Path Alias
- `@/*` → root directory. Contoh: `@/components/FormSection` = `./components/FormSection`

### Directory Structure
```
app/                    # Next.js app router
  ├── layout.tsx        # Root layout, Google Fonts, metadata
  ├── page.tsx          # Main form page dengan state management
  └── globals.css       # Tailwind imports, custom theme, utility classes
components/
  ├── *.tsx             # Reusable form components (InputField, TextArea, dll.)
  └── sections/
      └── AllSections.tsx  # 22 form sections (A-V) dengan conditional rendering
lib/
  ├── localStorage.ts   # Form data & draft management
  └── pdfGenerator.ts   # Print-based PDF generation
types/
  └── form.types.ts     # FormData interface, service types, constants
```

## Key Patterns

### Form State Management
- State utama: `formData` (type `FormData`) di `app/page.tsx`
- Updates via `handleFieldChange(field, value)` pattern
- Auto-save dengan debounce 1 detik ke localStorage
- Draft system: save/load/delete dengan nama custom

### Conditional Sections
Sections N (E-commerce), O (Sistem Internal), P (SaaS) hanya muncul jika service type terkait dipilih di `formData.selectedServices`. Lihat `getVisibleSections()` di `app/page.tsx`.

### PDF Generation
Tidak menggunakan library PDF eksternal. `generatePDF()` membuka print window dengan HTML yang sudah diformat khusus untuk print. User memilih "Save as PDF" dari print dialog browser.

### Font System
Google Fonts dimuat di `app/layout.tsx`. Class font tersedia di `app/globals.css` (`.font-Poppins`, `.font-Inter`, dll). BrandColorsPicker dan BrandFontsPicker komponen menghandle preview.

### Component Props Pattern
Semua section components menggunakan interface `SectionProps`:
```typescript
interface SectionProps {
  data: FormData;
  onChange: (field: keyof FormData, value: any) => void;
}
```

## File Upload
File (logo, brand guide) dikonversi ke base64 string dan disimpan di localStorage. Perhatikan localStorage limit (~5MB).

## Sections Overview (A-V)
A. Ringkasan Proyek → B. Profil Bisnis → C. Sasaran & KPI → D. Target Audiens → E. Brand & Desain → F. Konten → G. Layanan → H. Fitur → I. Sitemap → J. Integrasi → K. SEO → L. Legal → M. Teknis → N-P (Conditional) → Q. Kredensial → R. Timeline → S. Stakeholder → T. Maintenance → U. QA → V. Approval
