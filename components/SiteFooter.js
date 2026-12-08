export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="footer-logo-frame">
            <img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" />
          </div>
          <p style={{ margin: '0 0 8px', color: '#f4f4f5', fontWeight: 500 }}>
            Built in our shop. Placed in one day.
          </p>
          <p style={{ margin: 0, maxWidth: '38ch', lineHeight: 1.5 }}>
            Matte black exterior with kiln-dried Western Red Cedar trim.
            Shop-built in Quispamsis with two-week delivery &amp; setup across
            Saint John, Rothesay, Hampton, and Southern New Brunswick.
          </p>
          <p style={{ margin: '10px 0 0', fontSize: '13px', color: 'var(--cedar-light)' }}>
            Contact:{' '}
            <a
              href="mailto:placed.sj@outlook.com"
              style={{ color: 'var(--cedar-light)', textDecoration: 'underline' }}
            >
              placed.sj@outlook.com
            </a>
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore</h3>
          <ul className="footer-links">
            <li><a href="/catalog">Shed &amp; Enclosure Catalog</a></li>
            <li><a href="/configurator">Full-Service Quote &amp; Build Portal</a></li>
            <li><a href="/blog">108 Field Guides &amp; Videos</a></li>
            <li><a href="/portal">Customer Order &amp; Cut-List Portal</a></li>
            <li><a href="/quote">Direct Site Inquiry</a></li>
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">Pricing &amp; Payment</h3>
          <ul className="footer-links">
            <li>Luxury Sheds: $4,499 – $9,999 CAD + HST</li>
            <li>Enclosures &amp; Boxes: $799 – $2,499 CAD + HST</li>
            <li>30% deposit starts build · 2-week setup</li>
            <li>All payment methods accepted (Card, E-Transfer, Cash)</li>
            <li>Quispamsis · Rothesay · Saint John · Hampton</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>shedsplace.vercel.app</span>
        <span>Black Shed + Cedar Trim · Built for Bay of Fundy Snow Loads</span>
      </div>
    </footer>
  );
}
