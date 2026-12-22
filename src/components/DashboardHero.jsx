import "./DashboardHero.css";

export default function DashboardHero({ todayLabel, onOpenHabits }) {
  return (
    <section className="dashboard-hero">
      <div className="dashboard-hero-content">
        <span className="dashboard-hero-date"><i /> {todayLabel}</span>
        <h1>Make today<br /><em>count.</em></h1>
        <p>Small routines. Steady progress. A better you, one day at a time.</p>
        <button type="button" onClick={onOpenHabits}>
          Open today&apos;s check-in <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="dashboard-hero-art" aria-hidden="true">
        <div className="hero-art-orbit">
          <div className="hero-art-core"><span>01</span><small>DAY AT A TIME</small></div>
          <i className="hero-art-spark spark-one" />
          <i className="hero-art-spark spark-two" />
        </div>
        <span className="hero-art-caption">CONSISTENCY<br />OVER PERFECTION</span>
      </div>
    </section>
  );
}
