'use client';
export const dynamic = 'force-dynamic';

import { useMemo, useState } from 'react';
import { allBlogs, categories, videoBlogCount } from '../../lib/blogs';

const PAGE_SIZE = 18;

export default function Blog() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filterTabs = ['All', `With Video (${videoBlogCount})`, ...categories];

  const filteredBlogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allBlogs.filter((post) => {
      const matchesTab =
        activeFilter === 'All'
          ? true
          : activeFilter.startsWith('With Video')
          ? post.hasVideo
          : post.category === activeFilter;

      if (!matchesTab) return false;
      if (!q) return true;

      return (
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        String(post.number).includes(q) ||
        (post.blurb || '').toLowerCase().includes(q)
      );
    });
  }, [activeFilter, query]);

  const visibleBlogs = filteredBlogs.slice(0, visibleCount);

  return (
    <div className="page-band">
      <div className="container">
        <div className="page-header-block">
          <p className="kicker">Southern NB Field Manual</p>
          <h1 className="page-title">108 Field Guides &amp; Build Videos</h1>
          <p className="page-lead">
            Plain-spoken notes on permits, 10 m² rules, Bay of Fundy snow loads,
            gravel pads, and enclosure airflow—paired with {videoBlogCount}{' '}
            related shop and yard video walkthroughs.
          </p>
        </div>

        <div className="filter-bar">
          <div className="segmented-group" role="tablist" aria-label="Filter guides by category">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab}
                data-active={activeFilter === tab ? 'true' : 'false'}
                className="seg-btn"
                onClick={() => {
                  setActiveFilter(tab);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ minWidth: '260px', flex: '0 1 320px' }}>
            <label htmlFor="blog-search" className="field-label" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
              Search field guides
            </label>
            <input
              id="blog-search"
              type="search"
              className="input-control"
              placeholder="Search guides (e.g. permit, sauna, solar)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
          </div>
        </div>

        <p className="kicker-muted" style={{ marginBottom: '20px' }}>
          Showing {visibleBlogs.length} of {filteredBlogs.length} matching guides
        </p>

        {visibleBlogs.length === 0 ? (
          <div
            className="ledger-card"
            style={{ textAlign: 'center', padding: '48px 24px' }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>
              No guides match &ldquo;{query}&rdquo;
            </h2>
            <p style={{ margin: '0 0 18px', color: 'var(--ink-secondary)' }}>
              Try clearing your search or switching back to all 108 guides.
            </p>
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                setQuery('');
                setActiveFilter('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {visibleBlogs.map((post) => (
              <a
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="card"
                style={{ textDecoration: 'none' }}
              >
                <div className="card-media blog-card-media">
                  {post.hasVideo ? (
                    <video
                      src={post.videoUrl}
                      poster={post.coverUrl}
                      muted
                      loop
                      playsInline
                      preload="none"
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                    />
                  ) : (
                    <picture>
                      <source media="(max-width: 767px)" srcSet={post.mobileCoverUrl} />
                      <img
                        src={post.coverUrl}
                        alt={post.alt_text || post.title}
                        width="1280"
                        height="853"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  )}
                </div>
                <div className="card-body">
                  <p className="card-meta">
                    Guide #{post.number} · {post.category}
                    {post.hasVideo ? ' · Video' : ''}
                  </p>
                  <h2 className="card-title">{post.title}</h2>
                  <p className="card-copy">{post.blurb || post.meta_description}</p>
                  <div className="card-footer-row">
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--ink-muted)',
                        fontWeight: 500,
                      }}
                    >
                      {post.price_hint || 'From $4,499 CAD + HST'}
                    </span>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--cedar-hover)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {post.hasVideo ? 'Watch & Read →' : 'Read Guide →'}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {visibleBlogs.length < filteredBlogs.length && (
          <div style={{ marginTop: '36px', textAlign: 'center' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              Load More Guides ({filteredBlogs.length - visibleBlogs.length} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
