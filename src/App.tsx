import { useEffect, useState } from "react";
import init from "sql.js";
import wasm from "sql.js/dist/sql-wasm.wasm?url";
import { evaluate, simulate, query, type Arm } from "./engine";
import { Range, Stats, Bar, pct, Export } from "./ui";
const sql = init({ locateFile: () => wasm });
const pp = (v: number) => (100 * v).toFixed(2) + " pp";
export default function App() {
  const [custom, upload] = useState<Arm[]>(),
    [warning, warn] = useState("");
  const [mode, set] = useState(0),
    [min, change] = useState(1),
    [tol, limit] = useState(1),
    [simulation, save] = useState<Arm[]>([]),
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
  const arms = custom ?? simulation;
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
      <details>
        <summary>Analyze your own experiment CSV</summary>
        <pre>
          variant,users,activated,retained{"\n"}A,4000,1200,810{"\n"}
          B,4000,1500,900
        </pre>
        <input
          type="file"
          accept=".csv"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              if (f.size > 2048) throw Error();
              const [header, ...rows] = (await f.text()).trim().split(/\r?\n/);
              if (
                header.trim() !== "variant,users,activated,retained" ||
                rows.length !== 2
              )
                throw Error();
              const values = rows.map((line, i) => {
                const cols = line.split(",");
                const [n, a, r] = cols.slice(1).map(Number);
                if (
                  cols.length !== 4 ||
                  cols[0] !== ["A", "B"][i] ||
                  ![n, a, r].every(Number.isSafeInteger) ||
                  Math.min(a, r, n - a, n - r) < 10
                )
                  throw Error();
                return { n, a, r };
              });
              upload(values);
              warn("");
            } catch {
              warn(
                "Invalid CSV. Match the sample and include at least 10 successes and failures per metric.",
              );
            }
          }}
        />
        {warning}
      </details>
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
            value={custom ? -1 : mode}
            onChange={(e) => {
              upload(undefined);
              set(+e.target.value);
            }}
          >
            <option value="-1" disabled>
              Imported experiment
            </option>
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
          <Export
            name="decision"
            data={{ mode: custom ? "imported" : mode, min, tol, arms, result }}
          />
        </section>
        <section>
          <small>
            {custom
              ? "Imported totals"
              : "12,000 simulated assignments · SQLite"}
          </small>
          <h2>{custom ? "Control vs treatment" : "Control vs guided setup"}</h2>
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
            <summary>Inspect simulation SQL</summary>
            <pre>{query}</pre>
          </details>
        </section>
      </div>
    </>
  );
}
