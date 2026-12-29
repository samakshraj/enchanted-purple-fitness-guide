import { createFileRoute } from "@tanstack/react-router";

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
        <a className="wordmark" href="#home" aria-label="WORKOUT-GUIDE home">
          WORKOUT-GUIDE
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#training">Training</a>
          <a href="#progress">Progress</a>
          <a href="#community">Community</a>
        </nav>
        <a className="header-link" href="#training">
          Explore <span aria-hidden="true">↗</span>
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
            Your fitness journey starts with a single moment. Make it yours.
          </p>
          <a className="primary-link" href="#training">
            Start exploring <span aria-hidden="true">→</span>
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
            <p className="eyebrow section-eyebrow">Your space to grow</p>
            <h2 id="journey-title">The journey is yours.</h2>
          </div>
          <p className="section-note">A fresh start, with room for everything ahead.</p>
        </div>

        <div className="journey-grid">
          <article className="journey-card" id="training-card">
            <span className="card-index">01</span>
            <div className="card-symbol" aria-hidden="true">✳</div>
            <h3>Training</h3>
            <p>Your next step begins here.</p>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </article>
          <article className="journey-card journey-card-deep" id="progress">
            <span className="card-index">02</span>
            <div className="card-symbol" aria-hidden="true">◌</div>
            <h3>Progress</h3>
            <p>Every little win adds up.</p>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </article>
          <article className="journey-card journey-card-mid" id="community">
            <span className="card-index">03</span>
            <div className="card-symbol" aria-hidden="true">✧</div>
            <h3>Community</h3>
            <p>Find your people along the way.</p>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </article>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#home">WORKOUT-GUIDE</a>
        <p>A little more you, every day.</p>
        <span>© 2026 WORKOUT-GUIDE</span>
      </footer>
    </main>
  );
}
