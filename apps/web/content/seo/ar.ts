import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './ar/formats.ts';
import { home } from './ar/home.ts';
import { hubs } from './ar/hubs.ts';
import { local } from './ar/local.ts';
import { pairs } from './ar/pairs.ts';
import { tools } from './ar/tools.ts';

/** Arabic (Modern Standard) SEO content, written for its readers rather than translated line by line. */
const ar: SeoContent = { pairs, formats, hubs, home, tools, local };

export default ar;
