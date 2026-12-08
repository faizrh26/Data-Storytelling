export default function HeaderBar({ title, children }) {
  return (
    <section className="chart-card">
      <h2 className="chart-title">{title}</h2>
      {children}
    </section>
  );
}
