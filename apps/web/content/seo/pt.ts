import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './pt/formats.ts';
import { home } from './pt/home.ts';
import { hubs } from './pt/hubs.ts';
import { local } from './pt/local.ts';
import { pairs } from './pt/pairs.ts';

/** Brazilian Portuguese SEO content, written for its readers rather than translated line by line. */
const pt: SeoContent = { pairs, formats, hubs, home, local };

export default pt;
