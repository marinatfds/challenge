interface ValueDisplayProps {
  label: string;
  value: number;
  unit: string;
}

export function ValueDisplay({ label, value, unit }: ValueDisplayProps) {
  return (
    <div className="value-display">
      <span className="value-display-label">{label}</span>
      <span className="value-display-value">
        {value.toFixed(2)} {unit}
      </span>
    </div>
  );
}
