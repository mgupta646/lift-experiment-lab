import test from "node:test";
import assert from "node:assert/strict";
import init from "sql.js";
import { query, evaluate, simulate } from "./engine";
for (const [i, expected] of ["Ship", "Stop", "Audit split", "Hold"].entries()) {
  test(expected, async () => {
    const SQL = await init(),
      db = new SQL.Database();
    db.run(simulate(i));
    const rows = db
      .exec(query)[0]
      .values.map(([, n, a, r]) => ({
        n: Number(n),
        a: Number(a),
        r: Number(r),
      }));
    db.close();
    assert.equal(rows[0].n + rows[1].n, 12000);
    assert.ok(rows[0].a < 2500);
    assert.equal(evaluate(rows[0], rows[1], 0.01, 0.01).decision, expected);
  });
}
