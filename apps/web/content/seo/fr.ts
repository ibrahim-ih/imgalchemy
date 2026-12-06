import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './fr/formats.ts';
import { home } from './fr/home.ts';
import { hubs } from './fr/hubs.ts';
import { local } from './fr/local.ts';
import { pairs } from './fr/pairs.ts';
import { tools } from './fr/tools.ts';

/** French SEO content, written for French readers rather than translated line by line. */
const fr: SeoContent = { pairs, formats, hubs, home, tools, local };

export default fr;
