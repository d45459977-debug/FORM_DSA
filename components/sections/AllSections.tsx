import React from 'react';
import { InputField } from '../InputField';
import { TextArea } from '../TextArea';
import { SelectField } from '../SelectField';
import { CheckboxGroup } from '../CheckboxGroup';
import { RadioGroup } from '../RadioGroup';
import { FileUpload } from '../FileUpload';
import { BrandColorsPicker, BrandFontsPicker } from '../BrandColorFontPicker';
import { FormData, Language, MainSegment, DeviceType, ContentStatus, HostingPreference, ServiceType, BudgetRange } from '@/types/form.types';

interface SectionProps {
  data: FormData;
  onChange: (field: keyof FormData, value: any) => void;
}

// Helper to create input change handler
const handleInputChange = (props: SectionProps, field: keyof FormData) => (
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
) => {
  props.onChange(field, e.target.value);
};

// A. Ringkasan Proyek
export const SummarySection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <InputField
      label="Nama Perusahaan / Brand"
      name="projectName"
      value={data.projectName}
      onChange={handleInputChange({ data, onChange }, 'projectName')}
      helpText="Nama bisnis client. Bisa nama PT, CV, atau nama brand yang mereka pakai."
    />

    <SelectField
      label="Website yang diminta"
      name="websiteType"
      value={data.websiteType}
      onChange={handleInputChange({ data, onChange }, 'websiteType')}
      options={[
        { value: 'web_statis', label: 'Web Statis — isi ga bisa diubah, paling murah & cepat' },
        { value: 'landing_page', label: 'Landing Page — satu halaman promosi, fokus konversi' },
        { value: 'web_dinamis', label: 'Web Dinamis — ada login, database, bisa update konten sendiri (CMS)' },
        { value: 'ecommerce', label: 'E-commerce — toko online dengan produk, keranjang, pembayaran' },
        { value: 'sistem_internal', label: 'Sistem Internal — aplikasi internal (ERP, HRM, Inventory, dll)' },
        { value: 'portal_saas', label: 'Portal/SaaS — platform multi-user berbayar, paling kompleks' },
      ]}
      helpText="Ini nentuin harga & lama pengerjaan. Tanyain: 'Ada yang bisa login ga? Ada yang bisa beli-beli ga?'"
    />

    <TextArea
      label="Tujuan utama proyek"
      name="projectGoal"
      value={data.projectGoal}
      onChange={handleInputChange({ data, onChange }, 'projectGoal')}
      placeholder="Mis. tingkatkan lead, penjualan, edukasi brand"
      maxLength={160}
      showCount
      rows={2}
      helpText="Client bikin website ini buat ngapain? Biar orang tau brand? Biar orang beli produk?"
    />

    <InputField
      label="URL situs saat ini (jika ada)"
      name="currentUrl"
      value={data.currentUrl || ''}
      onChange={handleInputChange({ data, onChange }, 'currentUrl')}
      type="url"
      placeholder="https://example.com"
      helpText="Kalau client udah punya website, catat URL-nya buat analisis."
    />

    <TextArea
      label="Contoh referensi (maks. 3 link)"
      name="references"
      value={(data.references || []).join('\n')}
      onChange={(e) => onChange('references', e.target.value.split('\n').filter(Boolean))}
      placeholder="https://example1.com&#10;https://example2.com&#10;https://example3.com"
      rows={3}
      helpText="Link website yang disukai client sebagai referensi desain/fitur."
    />
  </div>
);

// B. Profil Bisnis
export const BusinessSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <InputField
      label="Industri"
      name="industry"
      value={data.industry}
      onChange={handleInputChange({ data, onChange }, 'industry')}
      placeholder="Mis. Retail, Technology, Healthcare"
      helpText="Bidang usaha client. Kuliner, fashion, properti, kesehatan, teknologi, pendidikan, dll."
    />

    <TextArea
      label="Deskripsi singkat bisnis"
      name="businessDescription"
      value={data.businessDescription}
      onChange={handleInputChange({ data, onChange }, 'businessDescription')}
      placeholder="Jelaskan bisnis Anda dalam 1-2 kalimat"
      rows={3}
      helpText="Jelaskan bisnis client secara singkat. Ini bantu kita buat copywriting yang pas."
    />

    <InputField
      label="Unique Value Proposition (UVP)"
      name="uvp"
      value={data.uvp || ''}
      onChange={handleInputChange({ data, onChange }, 'uvp')}
      placeholder="Apa yang membuat bisnis Anda unik?"
      helpText="Apa yang bikin bisnis client beda dari kompetitor? Kalau client bingung, tanya: 'Kenapa customer lo milih lo, bukan kompetitor?'"
    />

    <InputField
      label="Lokasi operasional"
      name="location"
      value={data.location || ''}
      onChange={handleInputChange({ data, onChange }, 'location')}
      placeholder="Kota, Provinsi"
      helpText="Kota/provinsi tempat bisnis client beroperasi. Penting untuk SEO lokal."
    />

    <RadioGroup
      label="Bahasa situs"
      name="language"
      value={data.language}
      onChange={(v) => onChange('language', v as Language)}
      options={[
        { value: 'ID', label: 'Bahasa Indonesia' },
        { value: 'EN', label: 'English' },
        { value: 'Bilingual', label: 'Bilingual (ID + EN)' },
      ]}
      inline
      helpText="Bahasa utama yang dipakai di website. Bilingual butuh effort ekstra."
    />
  </div>
);

// C. Sasaran & KPI
export const KPISection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <CheckboxGroup
      label="Sasaran kuantitatif"
      name="quantitativeGoals"
      options={[
        { value: 'form_submit', label: 'Form submit — orang ngisi form (kontak/daftar/lead)' },
        { value: 'traffic', label: 'Traffic — banyak pengunjung datang ke website' },
        { value: 'conversion', label: 'Konversi checkout — orang yang selesaikan pembelian' },
        { value: 'time_on_site', label: 'Waktu tinggal — lama orang betah di website' },
        { value: 'dau', label: 'DAU — user aktif harian (khusus SaaS/app)' },
      ]}
      selectedValues={data.quantitativeGoals || []}
      onChange={(v) => onChange('quantitativeGoals', v)}
      columns={2}
      helpText="Pilih tujuan utama website. Bisa lebih dari satu."
    />

    <InputField
      label="KPI awal (baseline)"
      name="kpiBaseline"
      value={data.kpiBaseline || ''}
      onChange={handleInputChange({ data, onChange }, 'kpiBaseline')}
      placeholder="Mis. 1000 visitors/month"
      helpText="Angka performa sekarang sebelum website dibuat. Kalau ga ada, isi aja 'N/A'."
    />

    <InputField
      label="KPI target"
      name="kpiTarget"
      value={data.kpiTarget || ''}
      onChange={handleInputChange({ data, onChange }, 'kpiTarget')}
      placeholder="Mis. 3000 visitors dalam 3 bulan"
      helpText="Target yang mau dicapai. Contoh: '50 form submit per bulan dalam 3 bulan'. KPI = Key Performance Indicator (ukuran sukses)."
    />
  </div>
);

// D. Target Audiens
export const AudienceSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <RadioGroup
      label="Segment utama"
      name="mainSegment"
      value={data.mainSegment}
      onChange={(v) => onChange('mainSegment', v as MainSegment)}
      options={[
        { value: 'B2C', label: 'B2C (Business to Consumer)' },
        { value: 'B2B', label: 'B2B (Business to Business)' },
        { value: 'Pemerintah', label: 'Pemerintah' },
        { value: 'Komunitas', label: 'Komunitas' },
      ]}
      helpText="B2C = jual ke orang biasa. B2B = jual ke perusahaan lain. Tanyain: 'Pelanggan utama lo perorangan atau perusahaan?'"
    />

    <TextArea
      label="Persona singkat"
      name="persona"
      value={data.persona || ''}
      onChange={handleInputChange({ data, onChange }, 'persona')}
      placeholder="Usia, lokasi, kebutuhan utama"
      rows={3}
      helpText="Gambaran orang yang bakal buka website. Contoh: 'Ibu rumah tangga 25-40 tahun, Jabodetabek, cari catering untuk acara keluarga.'"
    />

    <RadioGroup
      label="Device dominan"
      name="dominantDevice"
      value={data.dominantDevice}
      onChange={(v) => onChange('dominantDevice', v as DeviceType)}
      options={[
        { value: 'Mobile', label: 'Mobile' },
        { value: 'Desktop', label: 'Desktop' },
        { value: 'Keduanya', label: 'Keduanya' },
      ]}
      inline
      helpText="Pengunjung lebih banyak buka dari HP atau laptop? Kalau ga tau, default-nya Mobile."
    />
  </div>
);

// E. Brand & Desain
export const BrandSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <FileUpload
      label="Logo & Identitas Visual"
      name="logoFile"
      value={data.logoFile}
      onChange={(v) => onChange('logoFile', v)}
      accept="image/*"
      helpText="Upload logo client dalam format SVG atau PNG dengan background transparan. Kalau ga ada, berarti client harus siapin dulu."
    />

    <FileUpload
      label="Panduan brand"
      name="brandGuideFile"
      value={data.brandGuideFile}
      onChange={(v) => onChange('brandGuideFile', v)}
      accept=".pdf,.doc,.docx,image/*"
      helpText="Dokumen aturan visual brand (warna resmi, font, cara pakai logo). Biasanya cuma perusahaan besar yang punya ini."
    />

    {/* Color Picker - 3 Warna Brand */}
    <BrandColorsPicker
      primaryColor={data.primaryColor || '#3B82F6'}
      secondaryColor={data.secondaryColor || '#6B7280'}
      accentColor={data.accentColor || '#F59E0B'}
      onPrimaryChange={(v) => onChange('primaryColor', v)}
      onSecondaryChange={(v) => onChange('secondaryColor', v)}
      onAccentChange={(v) => onChange('accentColor', v)}
    />

    {/* Font Picker - 2 Font */}
    <BrandFontsPicker
      headingFont={data.headingFont || "'Poppins', sans-serif"}
      bodyFont={data.bodyFont || "'Inter', sans-serif"}
      onHeadingChange={(v) => onChange('headingFont', v)}
      onBodyChange={(v) => onChange('bodyFont', v)}
    />

    <SelectField
      label="Preferensi gaya UI"
      name="uiStyle"
      value={data.uiStyle || ''}
      onChange={handleInputChange({ data, onChange }, 'uiStyle')}
      options={[
        { value: 'minimalis', label: 'Minimalis' },
        { value: 'modern', label: 'Modern' },
        { value: 'kreatif', label: 'Kreatif' },
        { value: 'korporat', label: 'Korporat' },
      ]}
      helpText="Minimalis = bersih, elegan (Apple). Modern = kekinian, animasi halus. Kreatif = unik, variatif. Korporat = formal, kayak website bank."
    />

    <TextArea
      label="Contoh situs yang disukai & alasannya"
      name="likedWebsites"
      value={data.likedWebsites || ''}
      onChange={handleInputChange({ data, onChange }, 'likedWebsites')}
      rows={3}
      helpText="Link website yang disukai client + alasannya. Ini bantu tim desain paham selera client."
    />
  </div>
);

// F. Konten
export const ContentSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <RadioGroup
      label="Status konten"
      name="contentStatus"
      value={data.contentStatus}
      onChange={(v) => onChange('contentStatus', v as ContentStatus)}
      options={[
        { value: 'siap', label: 'Sudah siap' },
        { value: 'perlu_ditulis', label: 'Perlu ditulis' },
        { value: 'campuran', label: 'Campuran' },
      ]}
      inline
      helpText="Sudah siap = client punya semua teks/foto. Perlu ditulis = kita yang buatin (kena biaya tambahan). Campuran = sebagian ada, sebagian minta tolong."
    />

    <RadioGroup
      label="Bahasa konten"
      name="contentLanguage"
      value={data.contentLanguage}
      onChange={(v) => onChange('contentLanguage', v as Language)}
      options={[
        { value: 'ID', label: 'Bahasa Indonesia' },
        { value: 'EN', label: 'English' },
        { value: 'Bilingual', label: 'Bilingual (ID + EN)' },
      ]}
      inline
      helpText="Bahasa yang dipakai untuk isi website. Bilingual butuh effort ekstra."
    />

    <TextArea
      label="Halaman penting & outline teks"
      name="pageOutline"
      value={data.pageOutline || ''}
      onChange={handleInputChange({ data, onChange }, 'pageOutline')}
      rows={4}
      helpText="Daftar halaman yang akan dibuat + outline singkat isinya. Contoh: Beranda (hero, about, services), Tentang Kami (profile, team), dll."
    />

    <TextArea
      label="Media: foto, video, ilustrasi"
      name="mediaLinks"
      value={data.mediaLinks || ''}
      onChange={handleInputChange({ data, onChange }, 'mediaLinks')}
      placeholder="Link ke Google Drive atau sumber media lain"
      rows={2}
      helpText="Link ke foto/video yang akan dipakai. Bisa Google Drive, Dropbox, dll."
    />
  </div>
);

// G. Layanan yang Dipilih
export const ServicesSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <CheckboxGroup
      label="Layanan yang dipilih"
      name="selectedServices"
      options={[
        { value: 'web_statis', label: 'Web Statis — isi ga bisa diubah, paling murah' },
        { value: 'landing_page', label: 'Landing Page — satu halaman promosi' },
        { value: 'web_dinamis', label: 'Web Dinamis — ada login, database, CMS' },
        { value: 'ecommerce', label: 'E-commerce — toko online lengkap' },
        { value: 'sistem_internal', label: 'Sistem Internal — ERP/HRM/Inventory' },
        { value: 'portal_saas', label: 'Portal/SaaS — platform multi-user berbayar' },
      ]}
      selectedValues={data.selectedServices}
      onChange={(v) => onChange('selectedServices', v as ServiceType[])}
      columns={2}
      helpText="Ini nentuin tipe proyek. Sections tambahan (N, O, P) bakal muncul sesuai layanan yang dipilih. Statis = paling simpel. SaaS = paling kompleks."
    />
  </div>
);

// H. Fitur Wajib
export const FeaturesSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <CheckboxGroup
      label="Fitur Wajib"
      name="requiredFeatures"
      options={[
        { value: 'contact_form', label: 'Form kontak' },
        { value: 'whatsapp_cta', label: 'CTA WhatsApp' },
        { value: 'live_chat', label: 'Live chat' },
        { value: 'blog', label: 'Blog/Artikel' },
        { value: 'multilanguage', label: 'Multi-bahasa' },
        { value: 'map', label: 'Integrasi peta / cabang' },
        { value: 'testimonial', label: 'Testimonial / portofolio' },
        { value: 'newsletter', label: 'Newsletter (email capture)' },
        { value: 'auth', label: 'Auth (login/daftar)' },
        { value: 'dashboard', label: 'Dashboard' },
        { value: 'file_upload', label: 'Upload file / manajemen media' },
        { value: 'roles', label: 'Role & permission (admin/editor/user)' },
      ]}
      selectedValues={data.requiredFeatures}
      onChange={(v) => onChange('requiredFeatures', v)}
      columns={3}
      helpText="Checklist fitur yang harus ada. Tanyain satu-satu ke client. CTA = tombol aksi. Auth = sistem login. Role = beda user punya akses beda."
    />
  </div>
);

// I. Struktur Halaman
export const SitemapSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <TextArea
      label="Menu utama"
      name="mainMenu"
      value={Array.isArray(data.mainMenu) ? data.mainMenu.join('\n') : data.mainMenu}
      onChange={(e) => onChange('mainMenu', e.target.value.split('\n').filter(Boolean))}
      placeholder="Beranda&#10;Layanan&#10;Portfolio&#10;Tentang&#10;Kontak"
      rows={5}
      helpText="Sitemap = daftar halaman yang akan dibuat. Kayak daftar isi buku. Client sering ga tau istilah 'sitemap', ganti tanya: 'Halaman apa aja yang mau ada di website?'"
    />

    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={data.hasDetailPages || false}
        onChange={(e) => onChange('hasDetailPages', e.target.checked)}
        className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
      />
      <span className="text-sm text-gray-700">Termasuk halaman detail layanan</span>
    </label>
    <p className="text-xs text-gray-500 -mt-2 ml-6">Centang kalau setiap layanan punya halaman detail sendiri.</p>
  </div>
);

// J. Integrasi
export const IntegrationSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <RadioGroup
      label="Domain"
      name="domainStatus"
      value={data.domainStatus || 'punya'}
      onChange={handleInputChange({ data, onChange }, 'domainStatus')}
      options={[
        { value: 'punya', label: 'Sudah punya' },
        { value: 'butuh_beli', label: 'Perlu dibeli' },
      ]}
      inline
      helpText="Tanyain: udah punya domain (alamat website) atau perlu dibeli dulu?"
    />

    <InputField
      label="Nama domain yang diinginkan"
      name="domainName"
      value={data.domainName || ''}
      onChange={handleInputChange({ data, onChange }, 'domainName')}
      placeholder="example.com"
      helpText="Alamat website yang mau dipakai. Contoh: namabisnis.com"
    />

    <SelectField
      label="Email bisnis"
      name="emailService"
      value={data.emailService || ''}
      onChange={handleInputChange({ data, onChange }, 'emailService')}
      options={[
        { value: 'google', label: 'Google Workspace' },
        { value: 'microsoft', label: 'Microsoft 365' },
        { value: 'other', label: 'Lainnya' },
      ]}
      helpText="Layanan email bisnis yang dipakai (kalau ada)."
    />

    <SelectField
      label="Payment gateway (untuk E-commerce)"
      name="paymentGateway"
      value={data.paymentGateway || ''}
      onChange={handleInputChange({ data, onChange }, 'paymentGateway')}
      options={[
        { value: 'midtrans', label: 'Midtrans' },
        { value: 'xendit', label: 'Xendit' },
        { value: 'tripay', label: 'Tripay' },
        { value: 'stripe', label: 'Stripe' },
        { value: 'paypal', label: 'PayPal' },
      ]}
      helpText="Sistem pembayaran online. Midtrans = punya Gojek, lebih umum. Xendit = fitur lebih lengkap. Client harus daftar sendiri & punya rekening bisnis."
    />

    <SelectField
      label="CRM/WA API/Email marketing"
      name="crmIntegration"
      value={data.crmIntegration || ''}
      onChange={handleInputChange({ data, onChange }, 'crmIntegration')}
      options={[
        { value: 'hubspot', label: 'HubSpot' },
        { value: 'mailchimp', label: 'Mailchimp' },
        { value: 'kirim_email', label: 'Kirim.email' },
        { value: 'wa_cloud', label: 'WA Cloud API' },
      ]}
      helpText="CRM = manage data pelanggan (HubSpot). WA Cloud API = kirim pesan WA otomatis. Email marketing = kirim email massal (Mailchimp)."
    />

    <InputField
      label="Analytics & Tag Manager"
      name="analyticsSetup"
      value={data.analyticsSetup || ''}
      onChange={handleInputChange({ data, onChange }, 'analyticsSetup')}
      placeholder="GA4, GTM, Pixel, etc."
      helpText="GA4 = Google Analytics (liat statistik pengunjung). GTM = Google Tag Manager. Pixel = kode dari Meta (Facebook/Instagram) buat tracking iklan."
    />
  </div>
);

// K. SEO & Growth
export const SEOSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <TextArea
      label="Keyword utama"
      name="keywords"
      value={data.keywords || ''}
      onChange={handleInputChange({ data, onChange }, 'keywords')}
      placeholder="3-5 kata kunci"
      rows={2}
      helpText="Kata kunci yang pengen diranking di Google. Orang ngetik apa biar nemuin website client? Contoh: 'jasa catering Bandung', 'kopi arabika online'."
    />

    <InputField
      label="Wilayah target SEO"
      name="targetRegion"
      value={data.targetRegion || ''}
      onChange={handleInputChange({ data, onChange }, 'targetRegion')}
      placeholder="Kota/Provinsi/Negara"
      helpText="Area mana yang jadi target. Misal: 'Bandung', 'Jawa Barat', 'Indonesia', atau 'Internasional'."
    />

    <InputField
      label="Schema/Markup"
      name="schemaTypes"
      value={data.schemaTypes || ''}
      onChange={handleInputChange({ data, onChange }, 'schemaTypes')}
      placeholder="Organization, LocalBusiness, Product, FAQ, Article"
      helpText="Kode khusus yang bantu Google 'ngerti' isi website. Hasilnya bisa muncul bintang rating, FAQ, dll di Google."
    />
  </div>
);

// L. Legal & Kepatuhan
export const LegalSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <TextArea
      label="Kebijakan privasi & cookies"
      name="privacyPolicy"
      value={data.privacyPolicy || ''}
      onChange={handleInputChange({ data, onChange }, 'privacyPolicy')}
      rows={3}
      helpText="Halaman yang jelasin data apa yang dikumpulin website, buat apa, dan cara hapusnya. Wajib kalau website ngumpulin data."
    />

    <TextArea
      label="S&K layanan"
      name="termsOfService"
      value={data.termsOfService || ''}
      onChange={handleInputChange({ data, onChange }, 'termsOfService')}
      rows={3}
      helpText="Syarat & ketentuan penggunaan website/layanan. Ini buat proteksi dari gugatan hukum."
    />

    <CheckboxGroup
      label="Kepatuhan"
      name="compliance"
      options={[
        { value: 'gdpr', label: 'GDPR' },
        { value: 'pdpa', label: 'PDPA' },
        { value: 'uu_pdp', label: 'UU PDP (Indonesia)' },
      ]}
      selectedValues={data.compliance || []}
      onChange={(v) => onChange('compliance', v)}
      helpText="GDPR = aturan Eropa. PDPA = Asia Tenggara. UU PDP = Indonesia. Kalau cuma target Indonesia & ga ngumpulin data sensitif, UU PDP cukup."
    />
  </div>
);

// M. Teknis & Hosting
export const TechnicalSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <RadioGroup
      label="Hosting"
      name="hostingPreference"
      value={data.hostingPreference}
      onChange={(v) => onChange('hostingPreference', v as HostingPreference)}
      options={[
        { value: 'klien', label: 'Disediakan klien' },
        { value: 'dsa', label: 'Dikelola DigitalStudioAgency' },
      ]}
      inline
      helpText="Server tempat file website disimpan. Client sewa sendiri atau kita yang kelola (kena biaya maintenance bulanan)."
    />

    <SelectField
      label="Performa target"
      name="performanceTarget"
      value={data.performanceTarget || ''}
      onChange={handleInputChange({ data, onChange }, 'performanceTarget')}
      options={[
        { value: 'lighthouse', label: 'Lighthouse > 90' },
        { value: 'ttfb', label: 'TTFB < 200 ms' },
        { value: 'cdn', label: 'CDN' },
        { value: 'all', label: 'Semua di atas' },
      ]}
      helpText="Lighthouse skor 90+ = website cepet bagus. TTFB < 200ms = server response cepet. CDN = jaringan server biar akses cepat dari mana aja."
    />

    <InputField
      label="Teknologi preferensi"
      name="technologyPreference"
      value={data.technologyPreference || ''}
      onChange={handleInputChange({ data, onChange }, 'technologyPreference')}
      placeholder="Next.js, React, Node.js, Supabase, etc."
      helpText="Tech stack yang dipakai. Kalau client punya developer sendiri yang nanti maintenance, tanyain mereka familiar sama teknologi apa."
    />
  </div>
);

// N. E-commerce (Conditional)
export const EcommerceSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <SelectField
      label="Jenis katalog"
      name="catalogType"
      value={data.ecommerceData?.catalogType || ''}
      onChange={(e) => onChange('ecommerceData', { ...data.ecommerceData, catalogType: e.target.value })}
      options={[
        { value: 'simple', label: 'Simple' },
        { value: 'variant', label: 'Variant' },
        { value: 'bundle', label: 'Bundle' },
      ]}
      helpText="Simple = produk tanpa varian. Variant = ada pilihan warna/ukuran. Bundle = paket beberapa produk."
    />

    <InputField
      label="Jumlah SKU awal"
      name="skuCount"
      type="number"
      value={data.ecommerceData?.skuCount || ''}
      onChange={(e) => onChange('ecommerceData', { ...data.ecommerceData, skuCount: parseInt(e.target.value) || 0 })}
      helpText="SKU = jumlah produk/varian yang dijual. 1 kaos dengan 3 ukuran dan 3 warna = 9 SKU."
    />

    <CheckboxGroup
      label="Metode pembayaran"
      name="paymentMethods"
      options={[
        { value: 'transfer', label: 'Transfer Bank' },
        { value: 'ewallet', label: 'E-Wallet' },
        { value: 'va', label: 'Virtual Account' },
        { value: 'cc', label: 'Kartu Kredit' },
        { value: 'cod', label: 'COD' },
      ]}
      selectedValues={data.ecommerceData?.paymentMethods || []}
      onChange={(v) => onChange('ecommerceData', { ...data.ecommerceData, paymentMethods: v })}
      columns={2}
      helpText="Metode pembayaran yang tersedia untuk customer."
    />

    <CheckboxGroup
      label="Metode pengiriman"
      name="shippingMethods"
      options={[
        { value: 'jne', label: 'JNE' },
        { value: 'jt', label: 'J&T' },
        { value: 'sicepat', label: 'Sicepat' },
        { value: 'gosend', label: 'GoSend' },
        { value: 'custom', label: 'Custom' },
      ]}
      selectedValues={data.ecommerceData?.shippingMethods || []}
      onChange={(v) => onChange('ecommerceData', { ...data.ecommerceData, shippingMethods: v })}
      columns={2}
      helpText="Ekspedisi yang tersedia untuk pengiriman."
    />

    <SelectField
      label="Aturan ongkir"
      name="shippingRule"
      value={data.ecommerceData?.shippingRule || ''}
      onChange={(e) => onChange('ecommerceData', { ...data.ecommerceData, shippingRule: e.target.value })}
      options={[
        { value: 'flat', label: 'Flat Rate' },
        { value: 'weight', label: 'Berbasis Berat' },
        { value: 'zone', label: 'Berbasis Zonasi' },
      ]}
      helpText="Flat = ongkir sama buat semua. Berat = dihitung dari berat. Zonasi = beda tiap kota/provinsi."
    />

    <InputField
      label="Manajemen stok"
      name="stockManagement"
      value={data.ecommerceData?.stockManagement || ''}
      onChange={(e) => onChange('ecommerceData', { ...data.ecommerceData, stockManagement: e.target.value })}
      placeholder="Pusat / Cabang"
      helpText="Bagaimana stok dikelola. Satu gudang pusat atau ada di banyak cabang?"
    />
  </div>
);

// O. Sistem Internal (Conditional)
export const InternalSystemSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <SelectField
      label="Jenis sistem"
      name="systemType"
      value={data.internalSystemData?.systemType || ''}
      onChange={(e) => onChange('internalSystemData', { ...data.internalSystemData, systemType: e.target.value })}
      options={[
        { value: 'erp', label: 'ERP' },
        { value: 'hrm', label: 'HRM' },
        { value: 'inventory', label: 'Inventory' },
        { value: 'helpdesk', label: 'Helpdesk' },
        { value: 'other', label: 'Lainnya' },
      ]}
      helpText="ERP = sistem terintegrasi (keuangan, HR, inventory). HRM = kelola karyawan. Inventory = kelola stok. Helpdesk = kelola komplain/tiket."
    />

    <TextArea
      label="Proses bisnis inti"
      name="businessProcess"
      value={data.internalSystemData?.businessProcess || ''}
      onChange={(e) => onChange('internalSystemData', { ...data.internalSystemData, businessProcess: e.target.value })}
      placeholder="Tahapan singkat proses bisnis"
      rows={3}
      helpText="Jelaskan alur proses bisnis yang mau di-automasi. Contoh: 'Employee request -> Manager approve -> HR process -> Finance pay'"
    />

    <TextArea
      label="Peran pengguna & hak akses"
      name="userRoles"
      value={data.internalSystemData?.userRoles || ''}
      onChange={(e) => onChange('internalSystemData', { ...data.internalSystemData, userRoles: e.target.value })}
      rows={3}
      helpText="Siapa saja yang punya akses dan bisa ngapain. Contoh: 'Admin bisa semua, Manager bisa approve, Staff cuma bisa view'"
    />

    <TextArea
      label="Integrasi internal"
      name="internalIntegration"
      value={data.internalSystemData?.internalIntegration || ''}
      onChange={(e) => onChange('internalSystemData', { ...data.internalSystemData, internalIntegration: e.target.value })}
      placeholder="API, database lama, Excel, dll."
      rows={2}
      helpText="Apakah sistem perlu connect ke sistem lain? API, database lama, export/import Excel, dll."
    />

    <CheckboxGroup
      label="Laporan yang dibutuhkan"
      name="reportTypes"
      options={[
        { value: 'pdf', label: 'PDF' },
        { value: 'excel', label: 'Excel' },
        { value: 'dashboard', label: 'Dashboard' },
      ]}
      selectedValues={data.internalSystemData?.reportTypes || []}
      onChange={(v) => onChange('internalSystemData', { ...data.internalSystemData, reportTypes: v })}
      helpText="Format laporan yang dibutuhkan."
    />
  </div>
);

// P. Portal/SaaS (Conditional)
export const SaaSSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <SelectField
      label="Model bisnis"
      name="businessModel"
      value={data.saasData?.businessModel || ''}
      onChange={(e) => onChange('saasData', { ...data.saasData, businessModel: e.target.value })}
      options={[
        { value: 'subscription', label: 'Subscription' },
        { value: 'freemium', label: 'Freemium' },
        { value: 'onetime', label: 'One-time' },
      ]}
      helpText="Subscription = bayar tiap bulan/tahun (Netflix). Freemium = gratis fitur terbatas, bayar buat premium (Canva). One-time = bayar sekali aja."
    />

    <TextArea
      label="Tier paket & fitur"
      name="tiers"
      value={data.saasData?.tiers || ''}
      onChange={(e) => onChange('saasData', { ...data.saasData, tiers: e.target.value })}
      placeholder="Basic/Pro/Enterprise"
      rows={3}
      helpText="Daftar paket harga & fitur per paket. Contoh: 'Basic: 10 user, Pro: 50 user, Enterprise: unlimited'"
    />

    <TextArea
      label="Penagihan"
      name="billingCycle"
      value={data.saasData?.billingCycle || ''}
      onChange={(e) => onChange('saasData', { ...data.saasData, billingCycle: e.target.value })}
      placeholder="Bulanan/tahunan, trial, proration"
      rows={2}
      helpText="Kapan & gimana cara tagih? Bulanan/tahunan, ada trial ga, gimana hitung prorata kalau upgrade/downgrade?"
    />

    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={data.saasData?.multiTenant || false}
        onChange={(e) => onChange('saasData', { ...data.saasData, multiTenant: e.target.checked })}
        className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
      />
      <span className="text-sm text-gray-700">Multi-tenant dengan isolasi data per tenant</span>
    </label>
    <p className="text-xs text-gray-500 -mt-2 ml-6">Multi-tenant = satu platform dipakai banyak perusahaan tapi datanya terpisah (kayak Shopify).</p>

    <TextArea
      label="KPI produk"
      name="kpiProducts"
      value={data.saasData?.kpiProducts || ''}
      onChange={(e) => onChange('saasData', { ...data.saasData, kpiProducts: e.target.value })}
      placeholder="Signup rate, activation, retention (DAU/WAU/MAU)"
      rows={2}
      helpText="Metrik keberhasilan produk SaaS. Signup = berapa orang daftar. Activation = berapa yang beneran pake. Retention = berapa yang tetap langganan."
    />
  </div>
);

// Q. Akses & Kredensial
export const CredentialsSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <InputField
      label="PIC Teknis - Nama"
      name="picName"
      value={data.picName}
      onChange={handleInputChange({ data, onChange }, 'picName')}
      helpText="PIC = Person In Charge. Siapa yang bisa lo hubungi buat urusan teknis (bukan cuma owner, tapi yang bisa kasih akses domain/hosting)."
    />

    <InputField
      label="PIC Teknis - Email"
      name="picEmail"
      value={data.picEmail}
      onChange={handleInputChange({ data, onChange }, 'picEmail')}
      type="email"
      helpText="Email PIC teknis. Buat kirim akses domain, hosting, dll."
    />

    <InputField
      label="PIC Teknis - WhatsApp"
      name="picPhone"
      value={data.picPhone}
      onChange={handleInputChange({ data, onChange }, 'picPhone')}
      type="tel"
      helpText="Nomor WA PIC teknis buat komunikasi cepat."
    />
  </div>
);

// R. Timeline & Anggaran
export const TimelineSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <InputField
      label="Target go-live"
      name="targetGoLive"
      value={data.targetGoLive}
      onChange={handleInputChange({ data, onChange }, 'targetGoLive')}
      type="date"
      helpText="Tanggal website resmi diluncurkan. Kalau minta timeline ga realistis, harus berani bilang ga bisa."
    />

    <InputField
      label="Deadline penting"
      name="importantDeadlines"
      value={data.importantDeadlines || ''}
      onChange={handleInputChange({ data, onChange }, 'importantDeadlines')}
      placeholder="Campaign, event launch, etc."
      helpText="Ada deadline khusus ga? Misal: 'Harus launch sebelum 17 Agustus buat campaign HUT RI'."
    />

    <SelectField
      label="Kisaran anggaran"
      name="budgetRange"
      value={data.budgetRange}
      onChange={handleInputChange({ data, onChange }, 'budgetRange')}
      options={[
        { value: 'Web Statis: Rp 1.8–3.5 juta', label: 'Web Statis: Rp 1.8–3.5 juta' },
        { value: 'Landing Page: Rp 1.2–4 juta', label: 'Landing Page: Rp 1.2–4 juta' },
        { value: 'Web Dinamis: Rp 6–20 juta', label: 'Web Dinamis: Rp 6–20 juta' },
        { value: 'E-commerce: Rp 5–35 juta', label: 'E-commerce: Rp 5–35 juta' },
        { value: 'Sistem Internal: Rp 12–50 juta', label: 'Sistem Internal: Rp 12–50 juta' },
        { value: 'Portal/SaaS: Rp 20–100+ juta', label: 'Portal/SaaS: Rp 20–100+ juta' },
      ]}
      helpText="Ini penting! Kalau budget cuma 2 juta tapi minta e-commerce, luruskan dari awal sebelum buang waktu."
    />
  </div>
);

// S. Stakeholder & Komunikasi
export const StakeholderSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <InputField
      label="Pengambil keputusan"
      name="decisionMaker"
      value={data.decisionMaker}
      onChange={handleInputChange({ data, onChange }, 'decisionMaker')}
      placeholder="Nama & peran"
      helpText="Siapa final decision maker-nya? Sering terjadi: udah deal sama satu orang, eh owner/direktur minta ubah semua di tengah proyek."
    />

    <SelectField
      label="Frekuensi update"
      name="updateFrequency"
      value={data.updateFrequency}
      onChange={handleInputChange({ data, onChange }, 'updateFrequency')}
      options={[
        { value: 'harian', label: 'Harian' },
        { value: 'mingguan', label: 'Mingguan' },
        { value: 'biweekly', label: '2 Minggu Sekali' },
      ]}
      helpText="Seberapa sering lapor progress ke client?"
    />

    <SelectField
      label="Channel komunikasi"
      name="communicationChannel"
      value={data.communicationChannel}
      onChange={handleInputChange({ data, onChange }, 'communicationChannel')}
      options={[
        { value: 'WA', label: 'WhatsApp' },
        { value: 'Email', label: 'Email' },
        { value: 'Slack', label: 'Slack' },
        { value: 'PM_tool', label: 'Project Management Tool' },
      ]}
      helpText="Lewat apa biasanya komunikasi? WA, Email, atau tools kayak Trello/Asana?"
    />
  </div>
);

// T. Pemeliharaan & SLA
export const MaintenanceSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <SelectField
      label="Maintenance plan"
      name="maintenancePlan"
      value={data.maintenancePlan}
      onChange={handleInputChange({ data, onChange }, 'maintenancePlan')}
      options={[
        { value: 'bulanan', label: 'Bulanan' },
        { value: 'tahunan', label: 'Tahunan' },
        { value: 'adhoc', label: 'Ad-hoc' },
      ]}
      helpText="Paket pemeliharaan setelah website jadi. Update security, backup, bugfix minor. Ini sumber pendapatan recurring."
    />

    <SelectField
      label="Waktu respon"
      name="responseTime"
      value={data.responseTime}
      onChange={handleInputChange({ data, onChange }, 'responseTime')}
      options={[
        { value: 'kritikal', label: 'Kritikal (<4 jam)' },
        { value: 'normal', label: 'Normal (1-2 hari)' },
      ]}
      helpText="SLA = Service Level Agreement. W respon kalau ada masalah. Contoh: kalau website down, respon maksimal 4 jam."
    />

    <p className="text-sm text-gray-600">
      Cakupan: update security, backup, bugfix minor, content support
    </p>
  </div>
);

// U. Analitik & QA
export const QASection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <TextArea
      label="Goal tracking"
      name="goalTracking"
      value={data.goalTracking || ''}
      onChange={handleInputChange({ data, onChange }, 'goalTracking')}
      placeholder="Form submit, checkout, signup, etc."
      rows={2}
      helpText="Aksi yang mau di-track di analytics. Contoh: 'form submit', 'add to cart', 'checkout success'."
    />

    <TextArea
      label="UAT: daftar skenario uji"
      name="uatScenarios"
      value={data.uatScenarios || ''}
      onChange={handleInputChange({ data, onChange }, 'uatScenarios')}
      rows={3}
      helpText="UAT = User Acceptance Testing. Daftar skenario yang bakal dicoba client sebelum launch. Contoh: 'Coba login, coba checkout, coba upload produk'."
    />

    <TextArea
      label="Rencana handover"
      name="handoverPlan"
      value={data.handoverPlan || ''}
      onChange={handleInputChange({ data, onChange }, 'handoverPlan')}
      placeholder="Video tutorial, admin guide, etc."
      rows={2}
      helpText="Handover = serah terima website ke client. Biasanya dikasi video tutorial cara update konten atau dokumen panduan."
    />
  </div>
);

// V. Dokumen & Persetujuan
export const ApprovalSection: React.FC<SectionProps> = ({ data, onChange }) => (
  <div className="space-y-4">
    <TextArea
      label="Dokumen yang diunggah"
      name="uploadedDocuments"
      value={(data.uploadedDocuments || []).join('\n')}
      onChange={(e) => onChange('uploadedDocuments', e.target.value.split('\n').filter(Boolean))}
      placeholder="Logo, brand guide, konten, legal"
      rows={3}
      helpText="Daftar dokumen yang sudah dikumpulin dari client."
    />

    <label className="flex items-start gap-3 p-4 border rounded-lg bg-yellow-50">
      <input
        type="checkbox"
        checked={data.scopeApproval}
        onChange={(e) => onChange('scopeApproval', e.target.checked)}
        className="w-5 h-5 text-sky-600 border-gray-300 rounded focus:ring-sky-500 mt-0.5"
      />
      <div>
        <span className="font-medium text-gray-800">Persetujuan scope*</span>
        <p className="text-sm text-gray-600 mt-1">
          Saya menyetujui ruang lingkup awal, timeline, dan biaya estimasi.
        </p>
      </div>
    </label>
    <p className="text-xs text-gray-500 -mt-2 ml-6">Penting! Tanpa persetujuan tertulis, client bisa minta fitur tambah tanpa bayar.</p>

    {data.scopeApproval && (
      <InputField
        label="Tanggal persetujuan"
        name="approvalDate"
        value={data.approvalDate || new Date().toISOString().split('T')[0]}
        onChange={handleInputChange({ data, onChange }, 'approvalDate')}
        type="date"
        helpText="Tanggal client menyetujui scope proyek."
      />
    )}
  </div>
);

// Section configuration
export const FORM_SECTIONS = [
  { id: 'summary', number: 'A', title: 'Ringkasan Proyek', component: SummarySection },
  { id: 'business', number: 'B', title: 'Profil Bisnis', component: BusinessSection },
  { id: 'kpi', number: 'C', title: 'Sasaran & KPI', component: KPISection },
  { id: 'audience', number: 'D', title: 'Target Audiens', component: AudienceSection },
  { id: 'brand', number: 'E', title: 'Brand & Desain', component: BrandSection },
  { id: 'content', number: 'F', title: 'Konten', component: ContentSection },
  { id: 'services', number: 'G', title: 'Layanan yang Dipilih', component: ServicesSection },
  { id: 'features', number: 'H', title: 'Fitur Wajib', component: FeaturesSection },
  { id: 'sitemap', number: 'I', title: 'Struktur Halaman', component: SitemapSection },
  { id: 'integration', number: 'J', title: 'Integrasi', component: IntegrationSection },
  { id: 'seo', number: 'K', title: 'SEO & Growth', component: SEOSection },
  { id: 'legal', number: 'L', title: 'Legal & Kepatuhan', component: LegalSection },
  { id: 'technical', number: 'M', title: 'Teknis & Hosting', component: TechnicalSection },
  { id: 'ecommerce', number: 'N', title: 'E-commerce (Khusus)', component: EcommerceSection, conditional: 'ecommerce' },
  { id: 'internal', number: 'O', title: 'Sistem Internal (Khusus)', component: InternalSystemSection, conditional: 'sistem_internal' },
  { id: 'saas', number: 'P', title: 'Portal/SaaS (Khusus)', component: SaaSSection, conditional: 'portal_saas' },
  { id: 'credentials', number: 'Q', title: 'Akses & Kredensial', component: CredentialsSection },
  { id: 'timeline', number: 'R', title: 'Timeline & Anggaran', component: TimelineSection },
  { id: 'stakeholder', number: 'S', title: 'Stakeholder & Komunikasi', component: StakeholderSection },
  { id: 'maintenance', number: 'T', title: 'Pemeliharaan & SLA', component: MaintenanceSection },
  { id: 'qa', number: 'U', title: 'Analitik, QA & Peluncuran', component: QASection },
  { id: 'approval', number: 'V', title: 'Dokumen & Persetujuan', component: ApprovalSection },
] as const;
