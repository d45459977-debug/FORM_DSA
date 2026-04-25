import { FormData, DraftData } from '@/types/form.types';

const STORAGE_KEY = 'dsa_form_data';
const DRAFTS_KEY = 'dsa_form_drafts';

/**
 * Save current form data to localStorage
 */
export const saveFormData = (data: FormData): void => {
  if (typeof window === 'undefined') return;
  try {
    const dataToSave = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Error saving form data:', error);
  }
};

/**
 * Load form data from localStorage
 */
export const loadFormData = (): FormData | null => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading form data:', error);
    return null;
  }
};

/**
 * Save a draft with a custom name
 */
export const saveDraft = (name: string, data: FormData): void => {
  if (typeof window === 'undefined') return;
  try {
    const drafts = getAllDrafts();
    const newDraft: DraftData = {
      id: crypto.randomUUID(),
      name,
      data,
      timestamp: new Date().toISOString(),
    };
    // Remove existing draft with same name if exists
    const filtered = drafts.filter((d) => d.name !== name);
    localStorage.setItem(DRAFTS_KEY, JSON.stringify([...filtered, newDraft]));
  } catch (error) {
    console.error('Error saving draft:', error);
  }
};

/**
 * Get all saved drafts
 */
export const getAllDrafts = (): DraftData[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(DRAFTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading drafts:', error);
    return [];
  }
};

/**
 * Load a specific draft by ID
 */
export const loadDraft = (id: string): DraftData | null => {
  if (typeof window === 'undefined') return null;
  try {
    const drafts = getAllDrafts();
    return drafts.find((d) => d.id === id) || null;
  } catch (error) {
    console.error('Error loading draft:', error);
    return null;
  }
};

/**
 * Delete a specific draft by ID
 */
export const deleteDraft = (id: string): void => {
  if (typeof window === 'undefined') return;
  try {
    const drafts = getAllDrafts().filter((d) => d.id !== id);
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch (error) {
    console.error('Error deleting draft:', error);
  }
};

/**
 * Clear current form data
 */
export const clearCurrentData = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing form data:', error);
  }
};

/**
 * Clear all drafts
 */
export const clearAllDrafts = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFTS_KEY);
  } catch (error) {
    console.error('Error clearing drafts:', error);
  }
};

/**
 * Clear all data (current form + drafts)
 */
export const clearAllData = (): void => {
  clearCurrentData();
  clearAllDrafts();
};

/**
 * Get storage usage info
 */
export const getStorageInfo = () => {
  if (typeof window === 'undefined') return { used: 0, total: 0, percentage: 0 };
  try {
    let used = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length + key.length;
      }
    }
    // localStorage typically has 5-10MB limit
    const total = 5 * 1024 * 1024; // 5MB
    return {
      used: Math.round(used / 1024), // KB
      total: Math.round(total / 1024), // KB
      percentage: Math.round((used / total) * 100),
    };
  } catch (error) {
    return { used: 0, total: 0, percentage: 0 };
  }
};
