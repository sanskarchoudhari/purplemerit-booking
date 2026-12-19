
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "./website-setup.css";

type Theme = "purple" | "charcoal" | "orange" | "red";
type Font = "Geist" | "Figtree" | "DM Sans" | "Urbanist";

const themes: { id: Theme; label: string; color: string }[] = [
  { id: "purple", label: "Purple", color: "#6135f5" },
  { id: "charcoal", label: "Charcoal", color: "#080808" },
  { id: "orange", label: "Orange", color: "#f4510b" },
  { id: "red", label: "Red", color: "#e92828" },
];

const fonts: Font[] = [
  "Geist",
  "Figtree",
  "DM Sans",
  "Urbanist",
];

export default function WebsiteSetup() {
  const router = useRouter();

  const [theme, setTheme] = useState<Theme>("purple");
  const [font, setFont] = useState<Font>("Geist");

  const [activeTab, setActiveTab] = useState("Home");

  const [username] = useState("aanya");

  const [activeFeature, setActiveFeature] = useState<number | null>(
    null
  );

  const continueToDashboard = () => {
    // Save theme and font here when backend integration is ready.
    localStorage.setItem(
      "creatorWebsiteCustomization",
      JSON.stringify({ theme, font })
    );

    router.push("/dashboard/bookings");
  };

  return (
    <main className="website-setup">
      <header className="setup-header">
        <h1>Here's your website</h1>
        <p>
          Preview and customize the look — you can always change this later.
        </p>
      </header>

      <div className="setup-layout">

        {/* LEFT: WEBSITE PREVIEW */}

        <section className="browser-preview">
          <div className="browser-top">
            <div className="browser-dots">
              <span />
              <span />
              <span />
            </div>

            <div className="browser-address">
              creators.app/{username}
            </div>
          </div>

          <div
            className={`creator-site theme-${theme}`}
            style={{ fontFamily: font }}
          >
            {/* WEBSITE NAVIGATION */}

            <nav className="creator-nav">
              <div className="creator-nav-left">
                {["Home", "Exclusive"].map((tab) => (
                  <button
                    key={tab}
                    className={activeTab === tab ? "active" : ""}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="creator-nav-right">
                <button>Log In</button>
                <button className="join-button">Join</button>
                <span className="nav-menu">⌁</span>
              </div>
            </nav>

            {/* WEBSITE CONTENT */}

            <div className="creator-site-content">

              {/* PROFILE COLUMN */}

              <aside className="creator-profile">
                <div className="creator-cover">
                  <div className="cover-label">Creator</div>
                </div>

                <div className="creator-avatar">
                  MC
                </div>

                <h3>Maya Chen <span>✓</span></h3>

                <p className="creator-bio">
                  Yoga teacher & wellness coach. Slow living advocate.
                  Sharing what's helping me build a life that feels
                  good, one mindful step at a time.
                </p>

                <div className="creator-profile-actions">
                  <button className="creator-primary">
                    Send Enquiry
                  </button>
                  <button className="connect-button">
                    Connect⌄
                  </button>
                </div>

                <div className="highlights">
                  <h4>Highlights</h4>
                  <div className="highlight-items">
                    {["Tips", "Recipes", "Studio", "Q&A", "Events"].map(
                      (item) => (
                        <div key={item}>
                          <span className="highlight-circle">
                            {item.charAt(0)}
                          </span>
                          <small>{item}</small>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </aside>

              {/* POSTS COLUMN */}

              <section className="creator-feed">

                <div className="feed-filter">
                  <span className="filter-avatar">A</span>
                  <span className="filter-pill">Members Only</span>
                  <span className="filter-pill">Public</span>
                </div>

                <p className="feed-time">Recent</p>

                <p className="feed-pinned">
                  ♧ Pinned · 1h ago
                </p>

                <div className="post-gallery">
                  <div className="gallery-main">
                    <span>▧</span>
                  </div>
                  <div className="gallery-side">
                    <div>▧</div>
                    <div>▧</div>
                    <div>▧</div>
                    <div className="gallery-more">+3</div>
                  </div>
                </div>

                <p className="post-caption">
                  Sunday market haul + what's in my studio bag this week
                </p>

                <div className="post-divider" />

                <p className="feed-time">25:29</p>

                <div className="post-text">
                  Three things I wish someone told me before my first
                  year of teaching yoga: your body will not look like
                  your students' bodies, rest is a practice not a
                  reward, and the...
                </div>

                <div className="post-divider" />

                <p className="feed-time">5h ago</p>

                <div className="post-gallery second-gallery">
                  <div className="gallery-main">
                    <span>▧</span>
                  </div>
                  <div className="gallery-side">
                    <div>▧</div>
                    <div>▧</div>
                  </div>
                </div>

                <p className="post-caption">Studio shoot</p>

                <p className="feed-time last-time">18h ago</p>
              </section>

              {/* RIGHT CONTENT COLUMN */}

              <aside className="creator-sidebar">

                <div className="event-card">
                  <span className="event-tag">
                    ✦ UPCOMING EVENT
                  </span>

                  <h3>
                    Live Q&A: Building a Slow Morning Routine
                  </h3>

                  <button>Get Reminders</button>
                </div>

                <div className="subscription-card">
                  <div className="subscription-heading">
                    <strong>Subscriptions</strong>
                    <small>View all +</small>
                  </div>

                  <p>Community</p>
                  <h3>₹199<span>/mo</span></h3>
                  <small>Community posts & lives</small>

                  <button className="creator-primary">
                    Subscribe
                  </button>
                </div>

                <div className="subscription-card inner-card">
                  <p>Inner Circle</p>
                  <h3>₹599<span>/mo</span></h3>
                  <small>Everything + 11 access</small>

                  <button className="creator-primary">
                    Subscribe
                  </button>
                </div>
              </aside>

            </div>
          </div>
        </section>

        {/* RIGHT: CUSTOMIZATION PANEL */}

        <aside className="customization-column">

          <section className="customization-card">
            <h2>Make it yours</h2>

            <p className="customization-subtitle">
              Pick a look for your site. You can change this anytime.
            </p>

            <div className="selector-group">
              <label>Color</label>

              <div className="color-options">
                {themes.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`color-option ${
                      theme === item.id ? "selected" : ""
                    }`}
                    onClick={() => setTheme(item.id)}
                    aria-label={`Select ${item.label} theme`}
                    aria-pressed={theme === item.id}
                  >
                    <span
                      className="color-circle"
                      style={{ backgroundColor: item.color }}
                    />
                    <small>{item.label}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="selector-group font-selector">
              <label>Font</label>

              <div className="font-options">
                {fonts.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`font-option ${
                      font === item ? "selected" : ""
                    }`}
                    onClick={() => setFont(item)}
                    aria-pressed={font === item}
                    style={{ fontFamily: item }}
                  >
                    <span className="font-aa">Aa</span>
                    <span>{item}</span>
                    {font === item && (
                      <span className="font-check">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* FEATURES */}

          <section className="features-card">
            {[
              {
                icon: "▧",
                title: "Post exclusive content for your subscribers",
              },
              {
                icon: "▤",
                title: "Sell memberships & one-off unlocks",
              },
              {
                icon: "↗",
                title: "Replace every other bio link with this one",
              },
            ].map((feature, index) => (
              <button
                type="button"
                key={index}
                className={`feature-item ${
                  activeFeature === index ? "feature-active" : ""
                }`}
                onClick={() =>
                  setActiveFeature(
                    activeFeature === index ? null : index
                  )
                }
              >
                <span className="feature-icon">{feature.icon}</span>
                <span>{feature.title}</span>
              </button>
            ))}
          </section>
        </aside>
      </div>

      {/* BOTTOM ACTIONS */}

      <footer className="setup-actions">
        <button
          className="complete-button"
          onClick={continueToDashboard}
        >
          Complete Building the Website
        </button>

        <button
          className="skip-button"
          onClick={continueToDashboard}
        >
          Skip to Dashboard
        </button>
      </footer>
    </main>
  );
}
