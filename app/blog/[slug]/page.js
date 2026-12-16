import { notFound } from 'next/navigation';
import { allBlogs, getArticle, getBlogBySlug } from '../../../lib/blogs';

const SITE_URL = 'https://shedsplace.vercel.app';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return allBlogs.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }) {
  const post = getBlogBySlug(params.slug);
  if (!post) {
    return {
      title: 'Guide not found | PLACED OUTDOOR',
      robots: { index: false, follow: false },
    };
  }

  const seoTitleOverrides = {
    6: 'Site Prep: Gravel Pad $350 & 4-Hour Foundation | PLACED',
    11: 'Dog Villas: Insulated & Dry for NB Winters | PLACED',
    13: 'Heat Pump Shields: 18-Inch Airflow Clearance | PLACED',
  };
  const title = seoTitleOverrides[post.number] || `${post.title} | PLACED OUTDOOR`;
  const description = (post.meta_description || post.blurb || '').slice(0, 160);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = new URL(post.coverUrl, SITE_URL).toString();

  return {
    title,
    description,
    keywords: [post.title, post.category, 'Southern New Brunswick sheds', 'Quispamsis sheds'],
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      siteName: 'PLACED OUTDOOR',
      title,
      description,
      images: [{ url: image, width: 1200, height: 800, alt: post.alt_text || post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default function BlogDetail({ params }) {
  if (!getBlogBySlug(params.slug)) notFound();
  const post = getArticle(params.slug);
  const currentIdx = allBlogs.findIndex((b) => b.slug === post.slug);
  const prevPost = currentIdx > 0 ? allBlogs[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < allBlogs.length - 1
      ? allBlogs[currentIdx + 1]
      : null;

  const articleUrl = `${SITE_URL}/blog/${post.slug}`;
  const articleImage = new URL(post.coverUrl, SITE_URL).toString();
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.meta_description || post.blurb,
    image: [articleImage],
    mainEntityOfPage: articleUrl,
    author: { '@type': 'Organization', name: 'PLACED OUTDOOR', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'PLACED OUTDOOR', url: SITE_URL },
    articleSection: post.category,
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div style={{ background: '#f6f3ee', minHeight: '100vh', paddingBottom: '72px' }}>
      {/* Rich Colored Forest Green Header Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #12241d 0%, #1a362b 100%)',
          color: '#ffffff',
          padding: '48px 24px 56px',
          borderBottom: '4px solid #8f4b1c',
          marginBottom: '40px',
        }}
      >
        <div className="container" style={{ maxWidth: '860px' }}>
          <p style={{ margin: '0 0 16px', fontSize: '14px' }}>
            <a
              href="/blog"
              style={{
                textDecoration: 'none',
                color: '#d69e6c',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              ← Back to 108 Field Guides
            </a>
          </p>
          <div
            style={{
              display: 'inline-block',
              background: '#8f4b1c',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '4px 10px',
              borderRadius: '999px',
              marginBottom: '12px',
            }}
          >
            Guide #{post.number} · {post.category}
            {post.hasVideo ? ' · 🎥 Video Walkthrough' : ''}
          </div>
          <h1
            style={{
              fontSize: 'clamp(2rem, 3.8vw, 2.8rem)',
              fontWeight: 700,
              lineHeight: 1.12,
              margin: '0 0 16px',
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}
          >
            {post.title}
          </h1>
          <p
            style={{
              fontSize: '17px',
              color: '#e2e8f0',
              lineHeight: 1.55,
              maxWidth: '68ch',
              margin: '0 0 20px',
            }}
          >
            {post.blurb}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13.5px',
              color: '#d69e6c',
              margin: 0,
              fontWeight: 600,
            }}
          >
            ✦ Built in our Quispamsis shop. Placed in one day. · {post.priceHint}
          </p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: '860px' }}>
        <article>
          {post.hasVideo && post.video ? (
            <figure
              style={{
                margin: '0 0 36px',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                background: '#12241d',
                border: '2px solid #8f4b1c',
                boxShadow: '0 16px 36px rgba(18, 36, 29, 0.15)',
              }}
            >
              <video
                src={post.video}
                poster={post.coverUrl}
                controls
                playsInline
                preload="none"
                style={{
                  width: '100%',
                  aspectRatio: '16 / 9',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <figcaption
                style={{
                  padding: '14px 20px',
                  background: '#12241d',
                  color: '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '13.5px',
                }}
              >
                <span style={{ fontWeight: 600 }}>
                  🎥 Related Shop Video Walkthrough · Guide #{post.number}
                </span>
                <span style={{ color: '#d69e6c', fontWeight: 600 }}>
                  Quispamsis Shop &amp; Yard Series
                </span>
              </figcaption>
            </figure>
          ) : (
            <figure
              style={{
                margin: '0 0 36px',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '2px solid #8f4b1c',
                boxShadow: '0 16px 36px rgba(18, 36, 29, 0.15)',
              }}
            >
              <picture>
                <source media="(max-width: 767px)" srcSet={post.mobileCoverUrl} />
                <img
                  src={post.coverUrl}
                  alt={post.alt_text || post.title}
                  width="1280"
                  height="853"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  style={{
                    width: '100%',
                    aspectRatio: '3 / 2',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </picture>
            </figure>
          )}

          {/* Colored Article Content Cards */}
          <div style={{ display: 'grid', gap: '24px', marginBottom: '40px' }}>
            {post.sections.map((section, idx) => (
              <section
                key={section.heading}
                style={{
                  background: idx % 2 === 0 ? '#ffffff' : '#fbf7f3',
                  border: '1px solid #e2e8f0',
                  borderLeft: '4px solid #8f4b1c',
                  borderRadius: 'var(--radius-md)',
                  padding: '28px 32px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                }}
              >
                <h2
                  style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    margin: '0 0 12px',
                    color: '#12241d',
                  }}
                >
                  {section.heading}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    lineHeight: 1.75,
                    color: '#334155',
                  }}
                >
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {post.spec && (
            <section
              style={{
                marginTop: '32px',
                marginBottom: '32px',
                background: '#12241d',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 'var(--radius-lg)',
                padding: '28px 32px',
                boxShadow: '0 12px 30px rgba(18, 36, 29, 0.2)',
              }}
            >
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#d69e6c',
                  margin: '0 0 12px',
                }}
              >
                ✦ Shop Specification · {post.category}
              </p>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ color: '#a3b3aa' }}>Footprint</span>
                  <span className="font-mono" style={{ fontSize: '13.5px', color: '#ffffff', textAlign: 'right', fontWeight: 600 }}>
                    {post.spec.footprint}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ color: '#a3b3aa' }}>Structure</span>
                  <span className="font-mono" style={{ fontSize: '13.5px', color: '#ffffff', textAlign: 'right', fontWeight: 600 }}>
                    {post.spec.framing}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ color: '#a3b3aa' }}>Exterior Finish</span>
                  <span className="font-mono" style={{ fontSize: '13.5px', color: '#ffffff', textAlign: 'right', fontWeight: 600 }}>
                    {post.spec.cladding}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
                  <span style={{ color: '#a3b3aa' }}>Typical Pricing</span>
                  <span className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#d69e6c' }}>
                    {post.priceHint}
                  </span>
                </div>
              </div>
            </section>
          )}

          <section
            style={{
              marginTop: '32px',
              marginBottom: '40px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderTop: '4px solid #386641',
              borderRadius: 'var(--radius-lg)',
              padding: '32px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
            }}
          >
            <p className="kicker" style={{ color: '#386641' }}>Quick Answers</p>
            <h2 style={{ margin: '0 0 20px', fontSize: '24px', fontWeight: 700, color: '#1a202c' }}>
              Frequently Asked Questions
            </h2>
            <div style={{ display: 'grid', gap: '20px' }}>
              {post.faq.map((item) => (
                <div
                  key={item.q}
                  style={{
                    paddingBottom: '16px',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <p style={{ fontWeight: 700, margin: '0 0 6px', fontSize: '16px', color: '#1e293b' }}>
                    {item.q}
                  </p>
                  <p style={{ margin: 0, color: '#475569', fontSize: '15px', lineHeight: 1.6 }}>
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Companion Editorial Edition Poster */}
          {post.posterUrl && (
            <section className="blog-poster-panel" style={{ background: '#12241d', border: '2px solid #8f4b1c', borderRadius: 'var(--radius-lg)', padding: '32px' }}>
              <div
                style={{
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: '#0b0b0d',
                }}
              >
                <img
                  src={post.posterUrl}
                  alt={post.posterTitle || post.title}
                  width="1280"
                  height="853"
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                  }}
                />
              </div>
              <div>
                <div
                  style={{
                    display: 'inline-block',
                    background: '#8f4b1c',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    marginBottom: '10px',
                  }}
                >
                  Featured Build Study · Guide #{post.number}
                </div>
                <h2 style={{ margin: '0 0 12px', fontSize: '24px', fontWeight: 700, color: '#ffffff' }}>
                  {post.posterTitle}
                </h2>
                <p style={{ margin: '0 0 20px', fontSize: '14.5px', color: '#cbd5e1', lineHeight: 1.6 }}>
                  Shop-framed in Quispamsis with 42 PSF snow-load engineering,
                  matte black siding, and kiln-dried Western Red Cedar trim.
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <a
                    href={`/configurator?model=${encodeURIComponent(
                      post.recommendedModel || 'luxury-shed'
                    )}&size=${encodeURIComponent(post.spec?.sizeId || '10x12')}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '42px',
                      padding: '0 22px',
                      background: '#8f4b1c',
                      color: '#ffffff',
                      fontWeight: 700,
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Configure &amp; Request a Build Quote →
                  </a>
                  <a
                    href="/catalog#lookbook"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '42px',
                      padding: '0 20px',
                      background: 'rgba(255,255,255,0.1)',
                      color: '#ffffff',
                      fontWeight: 600,
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Full Lookbook
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Related Field Guides */}
          {post.related && post.related.length > 0 && (
            <section style={{ marginBottom: '40px' }}>
              <p className="kicker" style={{ color: '#386641' }}>Keep Exploring</p>
              <h2 style={{ margin: '0 0 20px', fontSize: '22px', fontWeight: 700, color: '#1e293b' }}>
                Related {post.category} Field Guides
              </h2>
              <div className="grid-3">
                {post.related.map((rel) => (
                  <a
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="card"
                    style={{ textDecoration: 'none', borderTop: '4px solid #8f4b1c' }}
                  >
                    <div className="card-media blog-card-media">
                    <picture>
                      <source media="(max-width: 767px)" srcSet={rel.mobileCoverUrl} />
                      <img
                        src={rel.coverUrl}
                        alt={rel.title}
                        width="1280"
                        height="853"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                    </div>
                    <div className="card-body" style={{ padding: '16px' }}>
                      <p className="card-meta" style={{ marginBottom: '4px', color: '#8f4b1c', fontWeight: 700 }}>
                        Guide #{rel.number}
                        {rel.hasVideo ? ' · 🎥 Video' : ''}
                      </p>
                      <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#1e293b', lineHeight: 1.35 }}>
                        {rel.title}
                      </h3>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Locked End-Card Brand Lockup */}
          <div
            style={{
              padding: '24px 28px',
              background: '#12241d',
              color: '#ffffff',
              border: '2px solid #386641',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '32px',
            }}
          >
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#d69e6c', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Guide #{post.number} · {post.title}
              </p>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#e2e8f0' }}>
                shedsplace.vercel.app · placed.sj@outlook.com · Quispamsis, Saint John, Rothesay, Hampton
              </p>
            </div>
            <div style={{ background: '#ffffff', padding: '8px 14px', borderRadius: '8px' }}>
              <img
                src="/logos/placed-black-logo.png"
                alt="PLACED OUTDOOR"
                width="220"
                height="74"
                loading="lazy"
                decoding="async"
                style={{ height: '34px', width: 'auto', display: 'block' }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '24px',
              borderTop: '2px solid #cbd5e1',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <a
                href={`/configurator?model=${encodeURIComponent(
                  post.recommendedModel || 'luxury-shed'
                )}&size=${encodeURIComponent(post.spec?.sizeId || '10x12')}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '44px',
                  padding: '0 24px',
                  background: '#8f4b1c',
                  color: '#ffffff',
                  fontWeight: 700,
                  borderRadius: '8px',
                  textDecoration: 'none',
                }}
              >
                Configure This Build →
              </a>
              <a
                href="/quote"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '44px',
                  padding: '0 20px',
                  background: '#ffffff',
                  color: '#1e293b',
                  border: '1px solid #cbd5e1',
                  fontWeight: 600,
                  borderRadius: '8px',
                  textDecoration: 'none',
                }}
              >
                Ask About Your Site
              </a>
            </div>

            <div style={{ display: 'flex', gap: '16px', fontSize: '14.5px', fontWeight: 600 }}>
              {prevPost && (
                <a
                  href={`/blog/${prevPost.slug}`}
                  style={{ color: '#475569', textDecoration: 'none' }}
                >
                  ← Guide #{prevPost.number}
                </a>
              )}
              {nextPost && (
                <a
                  href={`/blog/${nextPost.slug}`}
                  style={{ color: '#12241d', textDecoration: 'none' }}
                >
                  Guide #{nextPost.number} →
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
    </>
  );
}
