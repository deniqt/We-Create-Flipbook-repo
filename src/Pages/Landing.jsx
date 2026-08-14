
import { Link } from "react-router-dom";
import "./landing.css";
function Landing() {
  return (
    <div className="landing-page">

      <nav className="navbar">
        <Link to="/" className="logo">
            We Create Flipbook
        </Link>

        <div className="nav-links">
            <a href="#features">
            Features
            </a>

            <a href="#how-it-works">
            How it works
            </a>

            <Link
            to="/create"
            className="nav-create-button"
            >
            Create Flipbook
            </Link>
        </div>
        </nav>

      <section className="hero">

        <div className="hero-content">

          <span className="hero-badge">
            ✨ Create something worth flipping
          </span>

          <h1>
            Turn your PDFs into
            <span> beautiful flipbooks.</span>
          </h1>

          <p>
            Upload your PDF and transform it into an
            interactive digital publication that you
            can read, share, and enjoy anywhere.
          </p>

          <div className="hero-actions">
           <Link
                to="/create"
                className="primary-button"
                >
                Create a Flipbook
                </Link>

            <button className="secondary-button">
              See how it works
            </button>
          </div>

        </div>

        <div className="hero-preview">

          <div className="preview-book">

            <div className="preview-page">
              <span>WE CREATE</span>
              <strong>FLIPBOOK</strong>
              <small>Turn your ideas into pages.</small>
            </div>

            <div className="preview-page">
              <div className="preview-lines"></div>
            </div>

          </div>

        </div>

      </section>

      <section
        className="features"
        id="features"
      >

        <h2>
          Everything you need to publish beautifully.
        </h2>

        <div className="feature-grid">

          <div className="feature-card">
            <span>📄</span>
            <h3>Upload</h3>
            <p>
              Upload your PDF and let us transform
              it into a digital flipbook.
            </p>
          </div>

          <div className="feature-card">
            <span>📖</span>
            <h3>Flip</h3>
            <p>
              Give your readers a natural,
              interactive page-turning experience.
            </p>
          </div>

          <div className="feature-card">
            <span>🔗</span>
            <h3>Share</h3>
            <p>
              Share your publication with anyone
              using a simple link.
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Landing;