// ============================================
// Global shared types for Mac EstudiOS
// ============================================

/** Generic Supabase mutation result */
export interface MutationResult<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
}

/** Re-export commonly used feature types for convenience */
export type { CatalogItem } from '@/features/catalog/useCatalog';
export type { DirectoryItem } from '@/features/directory/useDirectory';
export type { QuoteTemplate } from '@/features/templates/useTemplates';
export type { AppSettings, CompanySettings, TaxSetting } from '@/features/settings/useSettings';
