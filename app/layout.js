import './globals.css';
export const metadata = { metadataBase: new URL('https://placedsheds.vercel.app'), title: 'PLACED OUTDOOR: Built in our shop. Placed in one day.', description: 'Black shed + cedar trim. Quispamsis, Saint John, Southern NB. $4,499-$9,999 CAD + HST. placedsheds.vercel.app' };
export default function RootLayout({ children }) {
  return (<html lang="en"><body><header className="site-header"><a className="brand" href="/">PLACED OUTDOOR</a> <nav><a href="/catalog">Catalog</a> <a href="/configurator">Configurator</a> <a href="/movies">Movies</a> <a href="/portal">Portal</a></nav></header><main className="site-main">{children}</main><footer className="site-footer">placedsheds.vercel.app: Quispamsis, Saint John, Southern NB: Built in our shop. Placed in one day.</footer></body></html>);
}
