import { allBlogs } from '../lib/blogs';
export default function sitemap(){ const base='https://placedsheds.vercel.app'; return [{url: base, lastModified: new Date()}, {url: `${base}/catalog`, lastModified: new Date()}, ...allBlogs.map(b=>({ url: `${base}/blog/${b.slug}`, lastModified: new Date() }))]; }
