import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { WORKOUT_DAYS } from "@/lib/workouts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WORKOUT-GUIDE — Fitness, your way" },
      {
        name: "description",
        content: "A luminous starting point for your fitness journey.",
      },
      { property: "og:title", content: "WORKOUT-GUIDE — Fitness, your way" },
      {
        property: "og:description",
        content: "A luminous starting point for your fitness journey.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="fitness-site">
      <header className="site-header">
        <Link className="wordmark" to="/" aria-label="WORKOUT-GUIDE home">
          WORKOUT-GUIDE
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#training">Your week</a>
          <a href="#home">Start here</a>
        </nav>
        <a className="header-link" href="#training">
          View workouts <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="hero-panel" id="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span /> A little more you, every day</p>
          <h1 id="hero-title">
            Find your <em>strong.</em>
            <br />
            Feel the <em>magic.</em>
          </h1>
          <p className="hero-description">
            Six focused days. Your own pace. Make every session yours.
          </p>
          <a className="primary-link" href="#training">
            Choose your day <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-orb" aria-hidden="true">
          <div className="orb-ring orb-ring-outer" />
          <div className="orb-ring orb-ring-inner" />
          <div className="orb-core" />
          <span className="orb-spark orb-spark-one">✦</span>
          <span className="orb-spark orb-spark-two">✧</span>
          <span className="orb-spark orb-spark-three">·</span>
        </div>
        <span className="hero-caption" aria-hidden="true">MOVE IN YOUR OWN LIGHT</span>
      </section>

      <section className="journey-section" id="training" aria-labelledby="journey-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow section-eyebrow">Your six-day split</p>
            <h2 id="journey-title">Choose your workout.</h2>
          </div>
          <p className="section-note">Tap a day to add and save your exercises.</p>
        </div>

        <div className="journey-grid workout-day-grid">
          {WORKOUT_DAYS.map((day) => (
            <Link
              key={day.id}
              to="/workout/$day"
              params={{ day: day.id }}
              className={`journey-card workout-day-card ${day.tone}`}
            >
              <span className="card-index">{day.shortName}</span>
              <div className="card-symbol" aria-hidden="true">✧</div>
              <h3>{day.name}</h3>
              <p>{day.focus}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <Link className="wordmark footer-wordmark" to="/">WORKOUT-GUIDE</Link>
        <p>Move in your own light.</p>
        <span>© 2026 WORKOUT-GUIDE</span>
      </footer>
    </main>
  );
}
