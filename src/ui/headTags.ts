import { type PageMeta, SITE_NAME, SITE_ORIGIN } from './pageMeta.ts';

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const named = (name: string, content: string): string => `<meta name="${name}" content="${escape(content)}" />`;
const property = (name: string, content: string): string => `<meta property="${name}" content="${escape(content)}" />`;

/** The head tags of one page: its title, its description and what a link preview shows. */
export function headTags(meta: PageMeta): string {
  const url = `${SITE_ORIGIN}${meta.path}`;
  const image = `${SITE_ORIGIN}${meta.image.path}`;
  return [
    `<title>${escape(meta.title)}</title>`,
    named('description', meta.description),
    `<link rel="canonical" href="${escape(url)}" />`,
    property('og:site_name', SITE_NAME),
    property('og:type', 'website'),
    property('og:title', meta.title),
    property('og:description', meta.description),
    property('og:url', url),
    property('og:image', image),
    property('og:image:width', String(meta.image.width)),
    property('og:image:height', String(meta.image.height)),
    property('og:image:alt', meta.image.alt),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', meta.title),
    named('twitter:description', meta.description),
    named('twitter:image', image),
    named('twitter:image:alt', meta.image.alt),
  ].join('\n    ');
}
