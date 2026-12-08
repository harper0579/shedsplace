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
            Matte black exterior with kiln-dried Western Red Cedar trim. Shop-built in Quispamsis and placed across Saint John and Southern New Brunswick.
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore</h3>
          <ul className="footer-links">
            <li><a href="/catalog">Shed &amp; Enclosure Catalog</a></li>
            <li><a href="/configurator">Custom-Order Configurator</a></li>
            <li><a href="/blog">108 Field Guides &amp; Videos</a></li>
            <li><a href="/portal">Customer Order Portal</a></li>
            <li><a href="/quote">Request a Quote</a></li>
          </ul>
        </div>

        <div>
          <h3 className="footer-heading">Pricing &amp; Terms</h3>
          <ul className="footer-links">
            <li>Luxury Sheds: $4,499 – $9,999 CAD + HST</li>
            <li>Enclosures &amp; Boxes: $799 – $2,499 CAD + HST</li>
            <li>15% NB HST · 30% pre-tax deposit</li>
            <li>Cash or Interac E-Transfer only</li>
            <li>Quispamsis · Saint John · Southern NB</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>placedsheds.vercel.app</span>
        <span>Black Shed + Cedar Trim · Built for Bay of Fundy Snow Loads</span>
      </div>
    </footer>
  );
}
