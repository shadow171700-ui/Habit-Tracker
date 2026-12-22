import "./BrandHeader.css";

export default function BrandHeader() {
  return (
    <header className="site-header">
      <a className="site-brand" href="#overview" aria-label="Habitual home">
        <span className="site-brand-mark">
          <span />
        </span>
        <span>habitual<span className="brand-period">.</span></span>
      </a>
      <span className="site-header-label">MY DASHBOARD</span>
    </header>
  );
}
