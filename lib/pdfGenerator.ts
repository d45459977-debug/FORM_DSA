import { FormData } from '@/types/form.types';

export const generatePDF = async (data: FormData, filename: string = `brief-proyek-${data.projectName || 'dsa'}.pdf`): Promise<void> => {
  // Open print window - user can save as PDF from print dialog
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Mohon izinkan popup untuk download PDF.');
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${filename}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: Arial, sans-serif;
          padding: 30px;
          color: #333;
          background: white;
          max-width: 210mm;
          margin: 0 auto;
        }
        h1 {
          color: #0c4a6e;
          font-size: 28px;
          margin: 0;
          text-align: center;
        }
        h2 {
          color: #075985;
          font-size: 18px;
          margin: 10px 0 0 0;
          text-align: center;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #0ea5e9;
          padding-bottom: 20px;
        }
        .meta {
          color: #666;
          font-size: 12px;
          margin: 5px 0 0 0;
        }
        .section {
          margin-bottom: 25px;
          page-break-inside: avoid;
        }
        .section-title {
          background: #f0f9ff;
          color: #0c4a6e;
          padding: 10px 15px;
          margin: 0 0 15px 0;
          font-size: 16px;
          border-left: 4px solid #0ea5e9;
          border-radius: 4px;
        }
        .row {
          margin-bottom: 8px;
        }
        .label {
          color: #666;
          font-size: 12px;
          font-weight: 500;
          display: inline-block;
          min-width: 150px;
        }
        .value {
          color: #333;
          font-size: 12px;
        }
        .value-empty {
          color: #999;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #666;
          font-size: 11px;
        }
        @media print {
          body {
            padding: 20px;
          }
          .section {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      ${generatePDFHTML(data)}
      <script>
        // Auto-open print dialog when page loads
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 250);
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

const generatePDFHTML = (data: FormData): string => {
  return `
    <div class="header">
      <h1>DigitalStudioAgency</h1>
      <h2>Brief Proyek Web</h2>
      <p class="meta">Generated: ${new Date().toLocaleString('id-ID')}</p>
    </div>

    ${renderSection('A. Ringkasan Proyek', `
      ${renderRow('Nama Perusahaan/Brand', data.projectName)}
      ${renderRow('Tipe Website', data.websiteType)}
      ${renderRow('Tujuan Utama', data.projectGoal)}
      ${renderRow('URL Saat Ini', data.currentUrl)}
      ${renderRow('Referensi', (data.references || []).join(', '))}
    `)}

    ${renderSection('B. Profil Bisnis', `
      ${renderRow('Industri', data.industry)}
      ${renderRow('Deskripsi Bisnis', data.businessDescription)}
      ${renderRow('UVP', data.uvp)}
      ${renderRow('Lokasi', data.location)}
      ${renderRow('Bahasa', data.language)}
    `)}

    ${renderSection('C. Sasaran & KPI', `
      ${renderRow('Sasaran Kuantitatif', (data.quantitativeGoals || []).join(', '))}
      ${renderRow('KPI Awal', data.kpiBaseline)}
      ${renderRow('KPI Target', data.kpiTarget)}
    `)}

    ${renderSection('D. Target Audiens', `
      ${renderRow('Segment Utama', data.mainSegment)}
      ${renderRow('Persona', data.persona)}
      ${renderRow('Device Dominan', data.dominantDevice)}
    `)}

    ${renderSection('E. Brand & Desain', `
      ${renderRow('Palet Warna', data.colorPalette)}
      ${renderRow('Gaya UI', data.uiStyle)}
      ${renderRow('Situs yang Disukai', data.likedWebsites)}
      ${renderRow('Logo File', data.logoFile ? '✔ Terupload' : '')}
      ${renderRow('Brand Guide', data.brandGuideFile ? '✔ Terupload' : '')}
    `)}

    ${renderSection('F. Konten', `
      ${renderRow('Status Konten', data.contentStatus)}
      ${renderRow('Bahasa Konten', data.contentLanguage)}
      ${renderRow('Page Outline', data.pageOutline)}
      ${renderRow('Media Links', data.mediaLinks)}
    `)}

    ${renderSection('G. Layanan yang Dipilih', `
      ${renderRow('Layanan', (data.selectedServices || []).join(', '))}
    `)}

    ${renderSection('H. Fitur Wajib', `
      ${renderRow('Fitur', (data.requiredFeatures || []).join(', '))}
    `)}

    ${renderSection('I. Struktur Halaman', `
      ${renderRow('Menu Utama', Array.isArray(data.mainMenu) ? data.mainMenu.join(', ') : data.mainMenu)}
      ${renderRow('Halaman Detail', data.hasDetailPages ? '✔ Ya' : '✗ Tidak')}
    `)}

    ${renderSection('J. Integrasi', `
      ${renderRow('Domain', data.domainStatus)}
      ${renderRow('Nama Domain', data.domainName)}
      ${renderRow('Email Service', data.emailService)}
      ${renderRow('Payment Gateway', data.paymentGateway)}
      ${renderRow('CRM Integration', data.crmIntegration)}
      ${renderRow('Analytics', data.analyticsSetup)}
    `)}

    ${renderSection('K. SEO & Growth', `
      ${renderRow('Keywords', data.keywords)}
      ${renderRow('Wilayah Target', data.targetRegion)}
      ${renderRow('Schema/Markup', data.schemaTypes)}
    `)}

    ${renderSection('L. Legal & Kepatuhan', `
      ${renderRow('Privacy Policy', data.privacyPolicy)}
      ${renderRow('Terms of Service', data.termsOfService)}
      ${renderRow('Compliance', (data.compliance || []).join(', '))}
    `)}

    ${renderSection('M. Teknis & Hosting', `
      ${renderRow('Hosting', data.hostingPreference)}
      ${renderRow('Performa Target', data.performanceTarget)}
      ${renderRow('Teknologi', data.technologyPreference)}
    `)}

    ${data.ecommerceData ? renderSection('N. E-commerce', `
      ${renderRow('Jenis Katalog', data.ecommerceData?.catalogType)}
      ${renderRow('Jumlah SKU', data.ecommerceData?.skuCount)}
      ${renderRow('Metode Pembayaran', (data.ecommerceData?.paymentMethods || []).join(', '))}
      ${renderRow('Metode Pengiriman', (data.ecommerceData?.shippingMethods || []).join(', '))}
      ${renderRow('Aturan Ongkir', data.ecommerceData?.shippingRule)}
      ${renderRow('Manajemen Stok', data.ecommerceData?.stockManagement)}
    `) : ''}

    ${data.internalSystemData ? renderSection('O. Sistem Internal', `
      ${renderRow('Jenis Sistem', data.internalSystemData?.systemType)}
      ${renderRow('Proses Bisnis', data.internalSystemData?.businessProcess)}
      ${renderRow('User Roles', data.internalSystemData?.userRoles)}
      ${renderRow('Integrasi Internal', data.internalSystemData?.internalIntegration)}
      ${renderRow('Report Types', (data.internalSystemData?.reportTypes || []).join(', '))}
    `) : ''}

    ${data.saasData ? renderSection('P. Portal/SaaS', `
      ${renderRow('Model Bisnis', data.saasData?.businessModel)}
      ${renderRow('Tiers', data.saasData?.tiers)}
      ${renderRow('Billing Cycle', data.saasData?.billingCycle)}
      ${renderRow('Multi-tenant', data.saasData?.multiTenant ? '✔ Ya' : '✗ Tidak')}
      ${renderRow('KPI Produk', data.saasData?.kpiProducts)}
    `) : ''}

    ${renderSection('Q. Akses & Kredensial', `
      ${renderRow('PIC Nama', data.picName)}
      ${renderRow('PIC Email', data.picEmail)}
      ${renderRow('PIC WhatsApp', data.picPhone)}
    `)}

    ${renderSection('R. Timeline & Anggaran', `
      ${renderRow('Target Go-Live', data.targetGoLive)}
      ${renderRow('Deadline Penting', data.importantDeadlines)}
      ${renderRow('Budget Range', data.budgetRange)}
    `)}

    ${renderSection('S. Stakeholder & Komunikasi', `
      ${renderRow('Decision Maker', data.decisionMaker)}
      ${renderRow('Update Frequency', data.updateFrequency)}
      ${renderRow('Communication Channel', data.communicationChannel)}
    `)}

    ${renderSection('T. Pemeliharaan & SLA', `
      ${renderRow('Maintenance Plan', data.maintenancePlan)}
      ${renderRow('Response Time', data.responseTime)}
    `)}

    ${renderSection('U. Analitik, QA & Peluncuran', `
      ${renderRow('Goal Tracking', data.goalTracking)}
      ${renderRow('UAT Scenarios', data.uatScenarios)}
      ${renderRow('Handover Plan', data.handoverPlan)}
    `)}

    ${renderSection('V. Dokumen & Persetujuan', `
      ${renderRow('Dokumen', (data.uploadedDocuments || []).join(', '))}
      ${renderRow('Scope Approval', data.scopeApproval ? '✔ Disetujui' : '✗ Belum disetujui')}
      ${renderRow('Tanggal Persetujuan', data.approvalDate)}
    `)}

    <div class="footer">
      <p>DigitalStudioAgency - Web Development Brief</p>
      <p>${new Date().getFullYear()}</p>
    </div>
  `;
};

const renderSection = (title: string, content: string): string => {
  return `
    <div class="section">
      <h3 class="section-title">${title}</h3>
      ${content}
    </div>
  `;
};

const renderRow = (label: string, value: string | undefined): string => {
  const displayValue = value && value !== '-' ? value : '';
  const isEmpty = !displayValue;

  return `
    <div class="row">
      <span class="label">${label}:</span>
      <span class="value ${isEmpty ? 'value-empty' : ''}">${displayValue || '-'}</span>
    </div>
  `;
};
