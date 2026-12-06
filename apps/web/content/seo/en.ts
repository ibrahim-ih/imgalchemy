import type { SeoContent } from '@/lib/seo/content.ts';

import { formats } from './en/formats.ts';
import { home } from './en/home.ts';
import { hubs } from './en/hubs.ts';
import { local } from './en/local.ts';
import { pairs } from './en/pairs.ts';
import { tools } from './en/tools.ts';

/** English SEO content: the reference the other languages adapt (spec §14.4). */
const en: SeoContent = { pairs, formats, hubs, home, tools, local };

export default en;
