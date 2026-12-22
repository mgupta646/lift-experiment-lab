export const query = `WITH users AS (
  SELECT a.id, a.variant,
    MAX(e.event = 'activated') AS activated,
    MAX(e.event = 'day7') AS retained
  FROM assignments a LEFT JOIN events e ON a.id=e.id
  GROUP BY a.id, a.variant
)
SELECT variant, COUNT(*) AS users,
  SUM(activated), SUM(retained)
FROM users GROUP BY variant ORDER BY variant`;
export type Arm = { n: number; a: number; r: number };
export function simulate(mode: number) {
  let seed = 54321;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const assignments = [],
    events = [];
  for (let i = 0; i < 12000; i++) {
    const b = rand() < (mode === 2 ? 0.57 : 0.5);
    assignments.push("(" + i + "," + Number(b) + ")");
    const active = rand() < 0.32 + (b && mode !== 3 ? 0.05 : 0),
      retained = rand() < 0.21 + (b ? (mode === 1 ? -0.04 : 0.015) : 0);
    if (active)
      events.push("(" + i + ",'activated')", "(" + i + ",'activated')");
    if (retained) events.push("(" + i + ",'day7')");
  }
  return (
    "CREATE TABLE assignments(id INTEGER PRIMARY KEY,variant INTEGER);CREATE TABLE events(id INTEGER,event TEXT);INSERT INTO assignments VALUES " +
    assignments.join(",") +
    ";INSERT INTO events VALUES " +
    events.join(",") +
    ";"
  );
}
export function evaluate(a: Arm, b: Arm, minimum: number, tolerance: number) {
  function interval(k: "a" | "r") {
    const p = a[k] / a.n,
      q = b[k] / b.n,
      d = q - p,
      h = 1.96 * Math.sqrt((p * (1 - p)) / a.n + (q * (1 - q)) / b.n);
    return { p, q, d, lo: d - h, hi: d + h };
  }
  const activation = interval("a"),
    retention = interval("r"),
    z = Math.abs(a.n - b.n) / Math.sqrt(a.n + b.n);
  const decision =
    z > 3.29
      ? "Audit split"
      : retention.hi < -tolerance
        ? "Stop"
        : activation.lo > minimum && retention.lo >= -tolerance
          ? "Ship"
          : "Hold";
  return { activation, retention, z, decision };
}
