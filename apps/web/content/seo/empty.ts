import type { SeoContent } from '@/lib/seo/content.ts';

/** Languages whose SEO content isn't written yet: their SEO pages don't exist (404). */
const empty: SeoContent = { pairs: {}, formats: {}, hubs: {} };

export default empty;
