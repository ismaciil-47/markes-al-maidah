export const STAT_VARIANTS = [
  "stat-card--students",
  "stat-card--teachers",
  "stat-card--classes",
  "stat-card--halaqas",
];

export function getStatVariant(index = 0) {
  return STAT_VARIANTS[index % STAT_VARIANTS.length];
}

export default function StatCard({
  label,
  value,
  variant,
  index,
  icon,
  onClick,
  className = "",
  style,
  selected = false,
}) {
  const colorClass =
    variant ?? (typeof index === "number" ? getStatVariant(index) : "");
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      className={`stat-card${colorClass ? ` ${colorClass}` : ""}${selected ? " stat-card--selected" : ""}${className ? ` ${className}` : ""}`}
      onClick={onClick}
      style={style}
    >
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      {icon ? <span className="stat-card__icon">{icon}</span> : null}
    </Tag>
  );
}
