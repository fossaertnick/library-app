export function StatTile({ label, value, alert }: { label: string; value: number; alert?: boolean }) {
  return (
    <div className={alert ? 'card tile alert' : 'card tile'}>
      <strong>{value}</strong>
      <span className="muted small">{label}</span>
    </div>
  );
}
