import Hero from './hero/Hero.jsx';
import Story from './sections/Story.jsx';
import FinalReveal from './sections/FinalReveal.jsx';
import { FINAL_LINE, PRODUCT_NAME, downloadUrl } from './config/product.js';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <div className="shell nav">
          <a className="brand" href="#product" aria-label={`${PRODUCT_NAME} home`}>
            <img
              className="brand-mark"
              src={`${import.meta.env.BASE_URL}brand/hearly-mark-lime.svg`}
              alt=""
              width="28"
              height="28"
            />
            <span>{PRODUCT_NAME}</span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <a className="nav-link" href="#product">
              Product
            </a>
            <a className="nav-link" href="#story">
              Story
            </a>
            <a className="nav-link" href="#download">
              Download
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <Hero />

        <Story />

        <section className="shell section section-quiet download-section" id="download" aria-labelledby="download-heading">
          <FinalReveal />
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Desktop companion
          </span>
          <h2 className="section-title mt-4" id="download-heading">
            {FINAL_LINE}
          </h2>
          {downloadUrl ? (
            <div className="mt-7">
              <a className="button" href={downloadUrl}>
                Download for Windows
              </a>
            </div>
          ) : (
            <p className="body-copy mt-4">
              The Windows download link will appear here once the public installer is confirmed.
            </p>
          )}
          <a className="button button-secondary mt-6" href="#product">Explore the demo</a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <p className="footer-note">&copy; {PRODUCT_NAME}</p>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#faq">FAQ and release information</a>
            <a href="#download">Download</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
