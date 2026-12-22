import "./ProgressStats.css";

export default function ProgressStats({
  habitCount,
  completedToday,
  completedThisMonth,
  monthlyProgress,
}) {
  const stats = [
    {
      label: "MONTHLY PROGRESS",
      value: `${monthlyProgress}%`,
      accent: "green",
    },
    {
      label: "COMPLETED TODAY",
      value: `${completedToday}/${habitCount}`,
      accent: "orange",
    },
    {
      label: "CHECK-INS THIS MONTH",
      value: completedThisMonth,
      accent: "blue",
    },
  ];

  return (
    <section className="progress-stats" aria-label="Monthly progress">
      {stats.map((stat) => (
        <article className={`progress-card ${stat.accent}`} key={stat.label}>
          <div className="progress-card-top">
            <span className="progress-card-dot" />
            <span>{stat.label}</span>
          </div>
          <strong className="progress-card-value">{stat.value}</strong>
          {stat.accent === "green" && (
            <span className="progress-line"><i style={{ width: `${monthlyProgress}%` }} /></span>
          )}
        </article>
      ))}
    </section>
  );
}
