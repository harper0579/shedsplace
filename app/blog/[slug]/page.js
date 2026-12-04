import { getArticle, getKnownSlugs } from "../../../lib/blogs";
export const dynamicParams = true;
export function generateStaticParams() { return getKnownSlugs().map((slug) => ({ slug })); }
export default function BlogDetail({ params }) {
  const post = getArticle(params.slug);
  return (
    <div style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", color: "#111", background: "#fff" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #eee" }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: "44px" }} /></a>
        <nav style={{ display: "flex", gap: "16px", fontWeight: 600 }}><a href="/catalog" style={{ color: "#111", textDecoration: "none" }}>Catalog</a><a href="/configurator" style={{ color: "#111", textDecoration: "none" }}>Configurator</a><a href="/blog" style={{ color: "#111", textDecoration: "none" }}>Blog</a><a href="/quote" style={{ color: "#111", textDecoration: "none" }}>Quote</a></nav>
      </header>
      <article style={{ padding: "32px 20px", maxWidth: "820px", margin: "0 auto" }}>
        <p style={{ letterSpacing: "2px", fontSize: "12px", fontWeight: 800 }}>BLOG #{post.number} | {post.category.toUpperCase()}</p>
        <h1 style={{ fontSize: "40px", lineHeight: "1.1", margin: "10px 0 12px" }}>{post.title}</h1>
        <p style={{ color: "#555", fontSize: "18px", lineHeight: "1.6" }}>{post.blurb}</p>
        <p style={{ fontWeight: 700, marginTop: "14px" }}>Built in our shop. Placed in one day. | {post.priceHint}</p>
        {post.sections.map((s) => (
          <section key={s.heading} style={{ marginTop: "26px" }}>
            <h2 style={{ fontSize: "26px", margin: "0 0 10px" }}>{s.heading}</h2>
            <p style={{ lineHeight: "1.7", color: "#333", fontSize: "16px" }}>{s.body}</p>
          </section>
        ))}
        <section style={{ marginTop: "28px", background: "#F6F1E9", borderRadius: "16px", padding: "20px" }}>
          <h2 style={{ margin: "0 0 12px" }}>FAQ</h2>
          {post.faq.map((f) => (<div key={f.q} style={{ marginBottom: "12px" }}><p style={{ fontWeight: 800, margin: "0 0 4px" }}>{f.q}</p><p style={{ margin: 0, color: "#555" }}>{f.a}</p></div>))}
        </section>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "22px" }}>
          <a href="/configurator" style={{ background: "#C68B4E", color: "#111", padding: "13px 20px", borderRadius: "999px", fontWeight: 800, textDecoration: "none" }}>Build this in configurator</a>
          <a href="/blog" style={{ background: "#111", color: "#fff", padding: "13px 20px", borderRadius: "999px", fontWeight: 800, textDecoration: "none" }}>All 108 guides</a>
        </div>
      </article>
      <footer style={{ borderTop: "1px solid #eee", padding: "20px", textAlign: "center", color: "#666", fontSize: "13px" }}>PLACED OUTDOOR - Built in our shop. Placed in one day.</footer>
    </div>
  );
}
