/**
 * Written legal pages, per language. Text may contain tokens filled from `lib/legal.ts` when the
 * page renders: {email}, {ttl} (minutes), {maxMb}, {quota}, {updated}.
 */
export type Block = string | { list: string[] };

export interface LegalSection {
  heading: string;
  body: Block[];
  /** Shows the table of service providers (from lib/legal.ts) after the text. */
  processors?: true;
}

export interface LegalDoc {
  /** <title>, without " | ImgAlchemy". */
  title: string;
  description: string;
  /** First paragraph, under the H1. */
  intro: string;
  sections: LegalSection[];
}

export interface LegalContent {
  privacy: LegalDoc;
  terms: LegalDoc;
}
