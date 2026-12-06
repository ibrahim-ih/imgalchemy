import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './es/formats.ts';
import { home } from './es/home.ts';
import { hubs } from './es/hubs.ts';
import { local } from './es/local.ts';
import { pairs } from './es/pairs.ts';
import { tools } from './es/tools.ts';

/** Spanish SEO content, written for Spanish readers rather than translated line by line. */
const es: SeoContent = { pairs, formats, hubs, home, tools, local };

export default es;
