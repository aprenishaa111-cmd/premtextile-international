export default function KineticRail({ label, items, className = '' }) {
  return (
    <div className={`kinetic-rail reveal-on-scroll ${className}`.trim()}>
      <p className="kinetic-rail__label">{label}</p>
      <ul className="kinetic-rail__track" aria-label={label} tabIndex={0}>
        {items.map((item, index) => (
          <li className="kinetic-rail__item" key={`${item}-${index}`}>
            <span className="kinetic-rail__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
