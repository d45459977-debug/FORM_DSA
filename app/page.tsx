'use client';

import { useState, useEffect } from 'react';
import { FormSection } from '@/components/FormSection';
import { FORM_SECTIONS } from '@/components/sections/AllSections';
import { FormData, INITIAL_FORM_DATA, DraftData } from '@/types/form.types';
import { saveFormData, loadFormData, getAllDrafts, saveDraft, deleteDraft, loadDraft, clearCurrentData } from '@/lib/localStorage';
import { generatePDF } from '@/lib/pdfGenerator';
import {
  Save,
  Download,
  FileText,
  Trash2,
  FolderOpen,
  CheckCircle,
  Menu,
  X,
} from 'lucide-react';

export default function FormPage() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [drafts, setDrafts] = useState<DraftData[]>([]);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['summary']));
  const [showDrafts, setShowDrafts] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [draftNameInput, setDraftNameInput] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  // Load data on mount
  useEffect(() => {
    const saved = loadFormData();
    if (saved) {
      setFormData(saved);
    }
    setDrafts(getAllDrafts());
  }, []);

  // Auto-save with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      saveFormData(formData);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);

    setSaveStatus('saving');
    return () => clearTimeout(timer);
  }, [formData]);

  const handleFieldChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setOpenSections(new Set(FORM_SECTIONS.map((s) => s.id)));
  };

  const handleCollapseAll = () => {
    setOpenSections(new Set());
  };

  const handleSaveAsDraft = () => {
    if (!draftNameInput.trim()) return;
    saveDraft(draftNameInput, formData);
    setDrafts(getAllDrafts());
    setDraftNameInput('');
    setShowSaveDialog(false);
  };

  const handleLoadDraft = (id: string) => {
    const draft = loadDraft(id);
    if (draft) {
      setFormData(draft.data);
      setShowDrafts(false);
    }
  };

  const handleDeleteDraft = (id: string) => {
    deleteDraft(id);
    setDrafts(getAllDrafts());
  };

  const handleClearForm = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua data form?')) {
      setFormData(INITIAL_FORM_DATA);
      clearCurrentData();
    }
  };

  const handleDownloadPDF = async () => {
    try {
      await generatePDF(formData);
    } catch (error) {
      alert('Gagal generate PDF. Silakan coba lagi.');
    }
  };

  // Get visible sections based on selected services
  const getVisibleSections = () => {
    return FORM_SECTIONS.filter((section) => {
      if (!section.conditional) return true;
      return formData.selectedServices.includes(section.conditional as any);
    });
  };

  // Calculate progress
  const calculateProgress = () => {
    const totalFields = 30; // Approximate count of important fields
    let filled = 0;

    if (formData.projectName) filled++;
    if (formData.websiteType) filled++;
    if (formData.projectGoal) filled++;
    if (formData.industry) filled++;
    if (formData.businessDescription) filled++;
    if (formData.picName) filled++;
    if (formData.picEmail) filled++;
    if (formData.picPhone) filled++;
    if (formData.targetGoLive) filled++;
    if (formData.decisionMaker) filled++;
    if (formData.selectedServices.length > 0) filled++;
    if (formData.requiredFeatures.length > 0) filled++;
    if (formData.scopeApproval) filled++;

    return Math.round((filled / totalFields) * 100);
  };

  const progress = calculateProgress();
  const visibleSections = getVisibleSections();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/favicon.png" alt="Logo" className="w-10 h-10" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">DigitalStudioAgency</h1>
              <p className="text-sm text-gray-500">Brief Proyek Web</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                <CheckCircle className="w-3 h-3" /> Tersimpan
              </span>
            )}
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                Menyimpan...
              </span>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-sky-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Action buttons */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleExpandAll} className="btn-secondary text-sm">
              <Menu className="w-4 h-4 mr-1" /> Expand All
            </button>
            <button type="button" onClick={handleCollapseAll} className="btn-secondary text-sm">
              Collapse All
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setShowDrafts(!showDrafts)} className="btn-secondary text-sm">
              <FolderOpen className="w-4 h-4 mr-1" /> Drafts ({drafts.length})
            </button>
            <button type="button" onClick={() => setShowSaveDialog(true)} className="btn-secondary text-sm">
              <Save className="w-4 h-4 mr-1" /> Save Draft
            </button>
            <button type="button" onClick={handleClearForm} className="btn-secondary text-sm text-red-600 hover:bg-red-50">
              <Trash2 className="w-4 h-4 mr-1" /> Clear
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="btn-primary text-sm"
            >
              <Download className="w-4 h-4 mr-1" /> Download PDF
            </button>
          </div>
        </div>

        {/* Drafts panel */}
        {showDrafts && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Draft Tersimpan</h3>
              <button type="button" onClick={() => setShowDrafts(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {drafts.length === 0 ? (
              <p className="text-gray-500 text-sm py-4 text-center">Belum ada draft tersimpan</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {drafts.map((draft) => (
                  <div key={draft.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{draft.name}</p>
                      <p className="text-xs text-gray-500">{new Date(draft.timestamp).toLocaleString('id-ID')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadDraft(draft.id)}
                        className="btn-primary text-xs py-1 px-3"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(draft.id)}
                        className="btn-danger text-xs py-1 px-3"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Save draft dialog */}
        {showSaveDialog && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={draftNameInput}
                onChange={(e) => setDraftNameInput(e.target.value)}
                placeholder="Nama draft..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveAsDraft()}
                autoFocus
              />
              <button type="button" onClick={handleSaveAsDraft} className="btn-primary">
                Save
              </button>
              <button type="button" onClick={() => setShowSaveDialog(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Form sections */}
        <form onSubmit={(e) => { e.preventDefault(); handleDownloadPDF(); }} className="space-y-4">
          {visibleSections.map((section) => {
            const SectionComponent = section.component;
            const isOpen = openSections.has(section.id);

            return (
              <FormSection
                key={section.id}
                id={section.id}
                number={section.number}
                title={section.title}
                defaultOpen={isOpen}
                onClick={() => toggleSection(section.id)}
              >
                <SectionComponent data={formData} onChange={handleFieldChange} />
              </FormSection>
            );
          })}

          {/* Submit button at bottom */}
          <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
            <button
              type="submit"
              className="w-full btn-primary py-3 text-lg"
            >
              <FileText className="w-5 h-5 mr-2" /> Download PDF Brief Proyek
            </button>
            <p className="text-center text-sm text-gray-500 mt-2">
              Download PDF meskipun form belum lengkap
            </p>
          </div>
        </form>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-6 bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} DigitalStudioAgency. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
