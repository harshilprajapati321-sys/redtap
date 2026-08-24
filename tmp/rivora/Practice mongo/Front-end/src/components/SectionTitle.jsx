export default function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="section-title">
      <div>
        <small>{eyebrow}</small>
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}
