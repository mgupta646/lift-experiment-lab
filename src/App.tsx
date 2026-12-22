import { useEffect, useState } from "react";
import init from "sql.js";
import wasm from "sql.js/dist/sql-wasm.wasm?url";
import { evaluate, simulate, query, type Arm } from "./engine";
import { Range, Stats, Bar, pct, Export } from "./ui";
const sql = init({ locateFile: () => wasm });
const pp = (v: number) => (100 * v).toFixed(2) + " pp";
export default function App() {
  const [mode, set] = useState(0),
    [min, change] = useState(1),
    [tol, limit] = useState(1),
    [arms, save] = useState<Arm[]>([]),
    [error, fail] = useState(false);
  useEffect(() => {
    sql
      .then((SQL) => {
        const db = new SQL.Database();
        try {
          db.run(simulate(mode));
          save(
            db
              .exec(query)[0]
              .values.map(([, n, a, r]) => ({ n: +n!, a: +a!, r: +r! })),
          );
        } finally {
          db.close();
        }
      })
      .catch(() => fail(true));
  }, [mode]);
  if (!arms.length)
    return (
      <p>
        {error
          ? "SQLite failed to load. Refresh to retry."
          : "Aggregating events…"}
      </p>
    );
  const result = evaluate(arms[0], arms[1], min / 100, tol / 100);
  return (
    <>
      <Stats
        items={{
          Decision: result.decision,
          "Activation lift": pp(result.activation.d),
          "Day 7 change": pp(result.retention.d),
          "Split z score": result.z.toFixed(2),
        }}
      />
      <div className="grid">
        <section>
          <h2>Onboarding test</h2>
          <select
            aria-label="Scenario"
            value={mode}
            onChange={(e) => set(+e.target.value)}
          >
            {[
              "Guided setup",
              "Retention drops",
              "Broken allocation",
              "No activation effect",
            ].map((s, i) => (
              <option value={i} key={s}>
                {s}
              </option>
            ))}
          </select>
          <Range
            label="Minimum lift"
            unit=" pp"
            min={0}
            max={6}
            step={0.5}
            value={min}
            set={change}
          />
          <Range
            label="Allowed retention loss"
            unit=" pp"
            min={0}
            max={4}
            step={0.5}
            value={tol}
            set={limit}
          />
          <p>
            Ship only when both lower confidence bounds clear the thresholds.
            Audit allocation first if the absolute split z score exceeds 3.29.
          </p>
          <Export name="decision" data={{ mode, min, tol, arms, result }} />
        </section>
        <section>
          <small>12,000 simulated assignments · SQLite</small>
          <h2>Control vs guided setup</h2>
          {[result.activation, result.retention].map((m, i) => (
            <article key={i}>
              <strong>{i ? "Day 7 retention" : "Activation"}</strong>
              <Bar
                label={"A · " + arms[0].n + " users · " + pct(m.p)}
                value={m.p}
              />
              <Bar
                label={"B · " + arms[1].n + " users · " + pct(m.q)}
                value={m.q}
              />
              95% interval for difference　{pp(m.lo)} to {pp(m.hi)}
            </article>
          ))}
          <details>
            <summary>Inspect SQL</summary>
            <pre>{query}</pre>
          </details>
        </section>
      </div>
    </>
  );
}
