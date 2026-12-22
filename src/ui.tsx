export const pct = (x: number) => (100 * x).toFixed(1) + "%";
export function Stats({ items }: { items: Record<string, string | number> }) {
  return (
    <div className="stats">
      {Object.entries(items).map(([key, value]) => (
        <div key={key}>
          <small>{key}</small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
export function Range({
  label,
  value,
  set,
  min,
  max,
  unit = "",
  step = 1,
}: {
  label: string;
  value: number;
  set: (x: number) => void;
  min: number;
  max: number;
  unit?: string;
  step?: number;
}) {
  return (
    <label>
      {label}
      <strong style={{ float: "right" }}>
        {value}
        {unit}
      </strong>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={step}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
export function Export({ name, data }: { name: string; data: unknown }) {
  return (
    <button
      onClick={() => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(data, null, 2)], {
            type: "application/json",
          }),
        );
        a.download = name + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }}
    >
      Export {name} ↓
    </button>
  );
}
export function Bar({
  label,
  value,
  max = 1,
}: {
  label: string;
  value: number;
  max?: number;
}) {
  return (
    <div className="bar">
      {label}
      <div>
        <i style={{ width: Math.min(100, (100 * value) / max) + "%" }} />
      </div>
    </div>
  );
}
