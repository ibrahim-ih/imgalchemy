import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './pt/formats.ts';
import { hubs } from './pt/hubs.ts';
import { pairs } from './pt/pairs.ts';

/** Brazilian Portuguese SEO content, written for its readers rather than translated line by line. */
const pt: SeoContent = { pairs, formats, hubs };

export default pt;
