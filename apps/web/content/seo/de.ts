import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './de/formats.ts';
import { home } from './de/home.ts';
import { hubs } from './de/hubs.ts';
import { local } from './de/local.ts';
import { pairs } from './de/pairs.ts';
import { tools } from './de/tools.ts';

/** German SEO content, written for German readers rather than translated line by line. */
const de: SeoContent = { pairs, formats, hubs, home, tools, local };

export default de;
