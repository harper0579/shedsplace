import { allBlogs, getArticle } from '../../../lib/blogs';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default function BlogDetail({ params }) {
  const post = getArticle(params.slug);
  const currentIdx = allBlogs.findIndex((b) => b.slug === post.slug);
  const prevPost = currentIdx > 0 ? allBlogs[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < allBlogs.length - 1
      ? allBlogs[currentIdx + 1]
      : null;

  return (
    <div className="page-band">
      <div className="container" style={{ maxWidth: '860px' }}>
        <p style={{ margin: '0 0 20px', fontSize: '14px' }}>
          <a
            href="/blog"
            style={{
              textDecoration: 'none',
              color: 'var(--ink-secondary)',
              fontWeight: 500,
            }}
          >
            ← Back to 108 Field Guides
          </a>
        </p>

        <article>
          <header style={{ marginBottom: '28px' }}>
            <p className="kicker">
              Guide #{post.number} · {post.category}
              {post.hasVideo ? ' · Video Walkthrough' : ''}
            </p>
            <h1 className="page-title" style={{ marginBottom: '14px' }}>
              {post.title}
            </h1>
            <p className="page-lead" style={{ marginBottom: '16px' }}>
              {post.blurb}
            </p>
            <p
              className="font-mono"
              style={{
                fontSize: '13px',
                color: 'var(--ink-muted)',
                margin: 0,
              }}
            >
              Built in our shop. Placed in one day. · {post.priceHint}
            </p>
          </header>

          {post.hasVideo && post.video ? (
            <figure
              style={{
                margin: '0 0 36px',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#0b0b0d',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <video
                src={post.video}
                poster={post.coverUrl}
                controls
                playsInline
                preload="metadata"
                style={{
                  width: '100%',
                  aspectRatio: '3 / 2',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              <figcaption
                style={{
                  padding: '12px 18px',
                  background: 'var(--bg-obsidian)',
                  color: '#f4f4f5',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '13px',
                }}
              >
                <span style={{ fontWeight: 500 }}>
                  Related Build Video · Guide #{post.number}
                </span>
                <span style={{ color: 'var(--cedar-light)', fontWeight: 600 }}>
                  Click play for audio · Quispamsis Shop
                </span>
              </figcaption>
            </figure>
          ) : (
            <figure
              style={{
                margin: '0 0 36px',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <img
                src={post.coverUrl}
                alt={post.title}
                style={{
                  width: '100%',
                  aspectRatio: '3 / 2',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </figure>
          )}

          <div style={{ maxWidth: '68ch' }}>
            {post.sections.map((section) => (
              <section key={section.heading} style={{ marginBottom: '28px' }}>
                <h2
                  style={{
                    fontSize: '23px',
                    fontWeight: 600,
                    margin: '0 0 10px',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {section.heading}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    lineHeight: 1.7,
                    color: 'var(--ink-secondary)',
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
                marginBottom: '28px',
                background: '#ffffff',
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-md)',
                padding: '22px 24px',
              }}
            >
              <p className="kicker" style={{ marginBottom: '6px' }}>
                Shop Specification · {post.category}
              </p>
              <div className="ledger-row">
                <span>Footprint</span>
                <span className="font-mono" style={{ fontSize: '13px', textAlign: 'right' }}>
                  {post.spec.footprint}
                </span>
              </div>
              <div className="ledger-row">
                <span>Structure</span>
                <span className="font-mono" style={{ fontSize: '13px', textAlign: 'right' }}>
                  {post.spec.framing}
                </span>
              </div>
              <div className="ledger-row">
                <span>Exterior Finish</span>
                <span className="font-mono" style={{ fontSize: '13px', textAlign: 'right' }}>
                  {post.spec.cladding}
                </span>
              </div>
              <div className="ledger-row" style={{ borderBottom: 'none' }}>
                <span>Typical Pricing</span>
                <span className="font-mono" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--cedar-hover)' }}>
                  {post.priceHint}
                </span>
              </div>
            </section>
          )}

          <section
            style={{
              marginTop: '28px',
              marginBottom: '36px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-md)',
              padding: '24px 28px',
            }}
          >
            <p className="kicker">Quick Answers</p>
            <h2 style={{ margin: '0 0 16px', fontSize: '22px', fontWeight: 600 }}>
              Frequently Asked Questions
            </h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              {post.faq.map((item) => (
                <div
                  key={item.q}
                  style={{
                    paddingBottom: '14px',
                    borderBottom: '1px solid var(--border-hairline)',
                  }}
                >
                  <p style={{ fontWeight: 600, margin: '0 0 4px', fontSize: '15px' }}>
                    {item.q}
                  </p>
                  <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '14px' }}>
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Companion Editorial Edition Poster */}
          {post.posterUrl && (
            <section className="blog-poster-panel">
              <div
                style={{
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-dark)',
                  background: '#0b0b0d',
                }}
              >
                <img
                  src={post.posterUrl}
                  alt={post.posterTitle || post.title}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                  }}
                />
              </div>
              <div>
                <p className="kicker" style={{ color: 'var(--cedar-light)', marginBottom: '6px' }}>
                  Featured Build Study · Guide #{post.number}
                </p>
                <h2 style={{ margin: '0 0 10px', fontSize: '22px', fontWeight: 500, color: '#ffffff' }}>
                  {post.posterTitle}
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: '14px', color: 'var(--ink-on-dark-muted)' }}>
                  Shop-framed in Quispamsis with 42 PSF snow-load engineering,
                  matte black siding, and kiln-dried Western Red Cedar trim.
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <a
                    href={`/configurator?model=${encodeURIComponent(
                      post.recommendedModel || 'luxury-shed'
                    )}&size=${encodeURIComponent(post.spec?.sizeId || '10x12')}`}
                    className="btn btn-primary"
                    style={{ minHeight: '38px', fontSize: '13px' }}
                  >
                    Configure &amp; Pay 30%
                  </a>
                  <a href="/catalog#lookbook" className="btn btn-outline-light" style={{ minHeight: '38px', fontSize: '13px' }}>
                    Full Lookbook
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Related Field Guides */}
          {post.related && post.related.length > 0 && (
            <section style={{ marginBottom: '32px' }}>
              <p className="kicker">Keep Exploring</p>
              <h2 style={{ margin: '0 0 16px', fontSize: '21px', fontWeight: 600 }}>
                Related {post.category} Field Guides
              </h2>
              <div className="grid-3">
                {post.related.map((rel) => (
                  <a
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="card"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="card-media blog-card-media">
                      <img src={rel.coverUrl} alt={rel.title} />
                    </div>
                    <div className="card-body" style={{ padding: '14px 16px' }}>
                      <p className="card-meta" style={{ marginBottom: '4px' }}>
                        Guide #{rel.number}
                        {rel.hasVideo ? ' · Video' : ''}
                      </p>
                      <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)', lineHeight: 1.3 }}>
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
              padding: '22px 24px',
              background: '#ffffff',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '28px',
            }}
          >
            <div>
              <p className="kicker-muted" style={{ margin: '0 0 4px' }}>
                Guide #{post.number} · {post.title}
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>
                shedsplace.vercel.app · placed.sj@outlook.com · Quispamsis, Saint John, Rothesay, Hampton
              </p>
            </div>
            <img
              src="/logos/placed-black-logo.png"
              alt="PLACED OUTDOOR"
              style={{ height: '38px', width: 'auto' }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
              paddingTop: '20px',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <a
                href={`/configurator?model=${encodeURIComponent(
                  post.recommendedModel || 'luxury-shed'
                )}&size=${encodeURIComponent(post.spec?.sizeId || '10x12')}`}
                className="btn btn-primary"
              >
                Configure This Build
              </a>
              <a href="/quote" className="btn btn-outline">
                Ask About Your Site
              </a>
            </div>

            <div style={{ display: 'flex', gap: '16px', fontSize: '14px', fontWeight: 500 }}>
              {prevPost && (
                <a
                  href={`/blog/${prevPost.slug}`}
                  style={{ color: 'var(--ink-secondary)', textDecoration: 'none' }}
                >
                  ← Guide #{prevPost.number}
                </a>
              )}
              {nextPost && (
                <a
                  href={`/blog/${nextPost.slug}`}
                  style={{ color: 'var(--ink-primary)', textDecoration: 'none', fontWeight: 600 }}
                >
                  Guide #{nextPost.number} →
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
