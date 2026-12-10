import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "AthleteLinQ",
  description: "Discover, verify and support grassroots African athletes — across every sport.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <div className="container">
            <Link href="/" className="brand">
              <img src="/logo.png" alt="AthleteLinQ" className="brand-logo" />
            </Link>
            <div className="nav-links">
              <Link href="/athletes">Discover</Link>
              <Link href="/login">Sign in</Link>
              <Link href="/signup" className="nav-cta">
                <span className="cta-long">Join free</span>
                <span className="cta-short">Join</span>
              </Link>
            </div>
          </div>
        </nav>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container">
            <div>
              <div className="footer-word">AthleteLinQ</div>
              <div>Grassroots talent, verified.</div>
            </div>
            <div>
              <Link href="/athletes">Discover</Link>
              <Link href="/signup">Join</Link>
              <Link href="/login">Sign in</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
