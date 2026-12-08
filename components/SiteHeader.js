'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/catalog', label: 'Catalog' },
  { href: '/configurator', label: 'Configurator' },
  { href: '/blog', label: 'Guides' },
  { href: '/portal', label: 'Portal' },
];

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a href="/" className="header-brand">
          PLACED <span className="header-brand-accent">OUTDOOR</span>
        </a>

        <nav className="header-nav" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <a
                key={item.href}
                href={item.href}
                className="header-link"
                data-active={isActive ? 'true' : 'false'}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">
          <a href="/quote" className="header-cta">
            Get Quote
          </a>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <div className="mobile-drawer" data-open={menuOpen ? 'true' : 'false'}>
        {NAV_LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="mobile-drawer-link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <a
          href="/quote"
          className="mobile-drawer-cta"
          onClick={() => setMenuOpen(false)}
        >
          Get Quote
        </a>
      </div>
    </header>
  );
}
