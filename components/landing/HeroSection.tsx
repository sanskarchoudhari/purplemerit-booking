
interface HeroSectionProps {
  onOpenAuth: () => void;
}

export default function HeroSection({ onOpenAuth }: HeroSectionProps) {
  return (
    <main className="hero-section">
      <div className="hero-content">
        <span className="hero-eyebrow">
          PLACEHOLDER EYEBROW TEXT
        </span>

        <h1>
          Lo-Fi Dummy Headline Goes
          <br className="desktop-break" /> Here
        </h1>

        <p className="hero-description">
          Placeholder supporting copy for the dummy landing page.
          This text stands in for real messaging until content is
          finalized.
        </p>

        <div className="hero-buttons" id="get-started">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenAuth}
          >
            Get Started
          </button>

          <a href="#image-preview" className="btn btn-secondary">
            Learn More
          </a>
        </div>
      </div>

      {/* <div className="hero-image" id="image-preview">
        <span>IMAGE PLACEHOLDER</span>
      </div> */}
      <div className="hero-image">
        <img
          src="/images/Hero-Get-Booked.png"
          alt="Purplemerit creator booking platform"
        />
      </div>
    </main>
  );
}
