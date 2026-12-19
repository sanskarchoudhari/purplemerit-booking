
"use client";

import { useRouter } from "next/navigation";
import "./bookings.css";

export default function BookingsDashboard() {
  const router = useRouter();

  return (
    <>
      <main className="booking-main">

        {/* PAGE HEADER */}
        <header className="booking-heading">
          <h1>Bookings</h1>
          <p>Get booked for 1:1 calls by fans and brands.</p>
        </header>

        {/* HERO SECTION */}
        <section className="booking-hero">

          <div className="hero-content">
            <span className="hero-eyebrow">
              BOOKINGS · 1:1 CALLS
            </span>

            <h2>
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>

            <p>
              Fans book paid video or voice calls with you.
              Brands book calls to talk collabs. You set the
              hours and prices — and approve every request.
            </p>

            {/* SET UP BOOKINGS */}
            <button
              className="hero-button"
              onClick={() =>
                router.push(
                  "/dashboard/bookings/managebookings"
                )
              }
            >
              Set up bookings <span>↗</span>
            </button>

            <small>
              Takes about 3 minutes. Nothing goes live until
              you share your link.
            </small>
          </div>

          {/* HERO VISUAL */}
          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="booking-request">
              <div className="request-header">
                <span className="request-avatar">P</span>

                <div>
                  <strong>Priya Sharma</strong>
                  <small>Video · 30 min · Thu 4:00 PM</small>
                </div>

                <strong>₹1,500</strong>
              </div>

              <div className="request-actions">
                <button>Decline</button>
                <button>Accept</button>
              </div>
            </div>

            <div className="collab-notification">
              ♥ Nike wants a collab call
            </div>
          </div>

        </section>

        {/* SETUP PROGRESS */}
        <section className="setup-section">

          <div className="setup-header">
            <span>GET STARTED · 2 STEPS + 2 OPTIONAL</span>

            <div className="progress-info">
              <div className="progress-bars">
                <span />
                <span />
              </div>

              0 of 2 done
            </div>
          </div>

          <div className="setup-grid">

            {/* STEP 1 */}
            <div className="setup-card">
              <span className="step-number">1</span>

              <h3>Set your hours & prices</h3>

              <p>
                Pick when people can book you and what each
                call costs — all on one page.
              </p>

              <button
                className="setup-button"
                onClick={() =>
                  router.push(
                    "/dashboard/bookings/availability"
                  )
                }
              >
                ▦ &nbsp; Set hours & prices
              </button>
            </div>

            {/* STEP 2 */}
            <div className="setup-card">
              <span className="step-number">2</span>

              <h3>
                Let AI take brand calls
                <span className="optional-tag">
                  Optional
                </span>
              </h3>

              <p>
                Your AI agent talks in your voice, finds out
                budget and timeline, and sends you a summary.
              </p>
            </div>

          </div>
        </section>
      </main>

      
    </>
  );
}
