import { getArticle } from "../../../lib/blogs";
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default function BlogDetail({ params }) {
  const post = getArticle(params.slug);
  return (
    <div>
      <article style={{ maxWidth: '820px', margin: '0 auto' }}>
        <p style={{ letterSpacing: '2px', fontSize: '12px', fontWeight: 800 }}>BLOG #{post.number} | {post.category.toUpperCase()}</p>
        <h1 style={{ fontSize: '38px', lineHeight: '1.1', margin: '10px 0 12px' }}>{post.title}</h1>
        <p style={{ color: '#555', fontSize: '18px', lineHeight: '1.6' }}>{post.blurb}</p>
        <p style={{ fontWeight: 700, marginTop: '14px' }}>Built in our shop. Placed in one day. | {post.priceHint}</p>

        {post.video && (
          <div style={{ margin: '24px 0', borderRadius: '16px', overflow: 'hidden', background: '#000', boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }}>
            <video
              src={post.video}
              controls
              playsInline
              style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: '12px 18px', background: '#111', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ fontWeight: 600 }}>▶ Video Related to Blog #{post.number}</span>
              <span style={{ color: '#C68B4E', fontWeight: 700 }}>Built in our shop. Placed in 1 day.</span>
            </div>
          </div>
        )}

        {post.sections.map((s) => (
          <section key={s.heading} style={{ marginTop: '26px' }}>
            <h2 style={{ fontSize: '24px', margin: '0 0 10px' }}>{s.heading}</h2>
            <p style={{ lineHeight: '1.7', color: '#333', fontSize: '16px' }}>{s.body}</p>
          </section>
        ))}

        <section style={{ marginTop: '28px', background: '#F6F1E9', borderRadius: '16px', padding: '20px' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '20px' }}>FAQ</h2>
          {post.faq.map((f) => (
            <div key={f.q} style={{ marginBottom: '12px' }}>
              <p style={{ fontWeight: 800, margin: '0 0 4px' }}>{f.q}</p>
              <p style={{ margin: 0, color: '#555' }}>{f.a}</p>
            </div>
          ))}
        </section>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '24px' }}>
          <a href="/configurator" style={{ background: '#C68B4E', color: '#111', padding: '13px 20px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>Build this in configurator</a>
          <a href="/blog" style={{ background: '#111', color: '#fff', padding: '13px 20px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>All Blog Posts & Videos</a>
        </div>
      </article>
    </div>
  );
}
