'use client';
import { allBlogs } from '../../lib/blogs';

export default function Blog() {
  return (
    <div>
      <section style={{ background: '#111', color: '#fff', padding: '40px 20px', textAlign: 'center', borderRadius: '16px', marginBottom: '32px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <p style={{ letterSpacing: '2px', fontSize: '12px', fontWeight: 800, color: '#C68B4E', margin: '0 0 10px' }}>QUISPAMSIS | SAINT JOHN | SOUTHERN NB</p>
          <h1 style={{ fontSize: '38px', fontWeight: 900, margin: '0 0 10px' }}>50+ Blog Posts & Related Videos</h1>
          <p style={{ fontSize: '16px', color: '#ccc', margin: 0 }}>Each blog post includes an embedded video related to the topic. Built in our shop. Placed in one day.</p>
        </div>
      </section>

      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {allBlogs.map((p) => {
            const videoFiles = [
              '/assets/aistudio/image_20261202_133936__1__4ffa379c.mp4',
              '/assets/aistudio/image_20261202_133938_aad21a67.mp4',
              '/assets/aistudio/image_20261202_133934_da2a0ff5.mp4',
              '/assets/aistudio/image_20261202_133932_dd463fd5.mp4'
            ];
            const vSrc = videoFiles[(p.number - 1) % videoFiles.length];
            return (
              <a
                key={p.slug}
                href={`/blog/${p.slug}`}
                style={{
                  border: '1px solid #eaeaea',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: '#111',
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#fff',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 24px rgba(0,0,0,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)'; }}
              >
                <div style={{ position: 'relative', height: '170px', background: '#000' }}>
                  <video
                    src={vSrc}
                    muted
                    loop
                    playsInline
                    onMouseEnter={(e) => e.target.play().catch(() => {})}
                    onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                    Blog #{p.number} - {p.category}
                  </div>
                  <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: '#C68B4E', color: '#111', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                    ▶ Video Included
                  </div>
                </div>
                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800 }}>{p.title}</h3>
                    <p style={{ color: '#555', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>{p.blurb || p.meta_description}</p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#C68B4E' }}>{p.price_hint || 'From $4,499 CAD + HST'}</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#111' }}>Read & watch -&gt;</span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
