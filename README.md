# Lift Lab

[Open live demo](https://mgupta646.github.io/lift-experiment-lab/) · [Build and tests](https://github.com/mgupta646/lift-experiment-lab/actions) · [Core logic](src/engine.ts)

**An experiment review for a team deciding whether to ship guided onboarding.** Start with the guided setup scenario and switch to retention drops. Higher activation alone cannot clear the release rule.

## Working with your data

Load daily or cohort totals as two CSV rows with header variant,users,activated,retained and variants A then B. Use unique randomized users. The tool rejects arms with fewer than ten outcomes or nonoutcomes. Ensure independent assignment and a completed seven day window. The SQL inspector applies only to simulation mode.

## Method

A seeded TypeScript generator produces 12,000 synthetic assignments and deliberately duplicated activation events. SQLite runs in WebAssembly. A left join retains users without events. A user level MAX collapses repeated actions before aggregation. The denominator is every assigned user, including those who never opened setup.

The expected allocation is 50:50. Absolute allocation z above 3.29 overrides other decisions. Otherwise, independent two sample Wald intervals estimate absolute differences in activation and day seven retention. Ship when the activation lower bound exceeds minimum lift and the retention lower bound meets the allowed loss. Stop if even the upper retention bound is unacceptable. Hold the remaining cases.

## Validation

Tests exercise ship, stop, allocation audit and hold. This is a fixed horizon teaching simulation with large samples and marginal 95% intervals. It has no sequential correction or joint coverage guarantee. Set thresholds before a real test, verify exposure and wait for retention windows to mature. Scenario changes do not constitute customer evidence.

## Run locally

Use Node.js 24. The application uses TypeScript, React and Vite. No API key is required.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` for a static bundle. GitHub Actions checks tests and builds before publishing the main branch to Pages.

## More projects by Mehul Gupta

[Kepler Transit Lab](https://github.com/mgupta646/kepler-transit-lab) · [Relay](https://github.com/mgupta646/relay-support-graph) · [Echo Discovery](https://github.com/mgupta646/echo-discovery) · [Release Bench](https://github.com/mgupta646/model-release-bench)
