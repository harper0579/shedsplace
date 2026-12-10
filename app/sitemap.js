export const dynamic = 'force-dynamic';
import { allBlogs } from '../lib/blogs';

export default function sitemap() {
  const base = 'https://shedsplace.vercel.app';
  return [
    { url: base, lastModified: new Date() },
    { url: `${base}/catalog`, lastModified: new Date() },
    { url: `${base}/configurator`, lastModified: new Date() },
    { url: `${base}/portal`, lastModified: new Date() },
    { url: `${base}/quote`, lastModified: new Date() },
    ...allBlogs.map((b) => ({ url: `${base}/blog/${b.slug}`, lastModified: new Date() })),
  ];
}
