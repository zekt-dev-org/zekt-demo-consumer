// Tells the demo page on www.zekt.dev how far this workflow is. This file is the same in zekt-demo-provider and
// zekt-demo-consumer.
//
//   node .github/scripts/report-progress.mjs <step> <status> <message>
//   node .github/scripts/report-progress.mjs next failed <message>      the step after the last one reported
//
// Reads: DEMO_API, CORRELATION_ID, WORKFLOW (provider or consumer), TOTAL_STEPS, and DEPLOYED_URL when there is one.
// The job needs `permissions: id-token: write`: Zekt accepts a report only with this run's GitHub OIDC token.
//
// A report that fails never fails the job: the visitor's page matters more than the progress bar.
import { appendFileSync } from 'node:fs';

const [stepArgument, status, message] = process.argv.slice(2);
const env = process.env;
const totalSteps = Number(env.TOTAL_STEPS);
const step = stepArgument === 'next' ? Math.min(Number(env.LAST_STEP ?? 0) + 1, totalSteps) : Number(stepArgument);

if (env.GITHUB_ENV && status !== 'failed') appendFileSync(env.GITHUB_ENV, `LAST_STEP=${step}\n`);

// A token lives about five minutes, so each report asks for its own instead of sharing the job's first one.
async function oidcToken() {
  const answer = await fetch(`${env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=api://zekt`, {
    headers: { Authorization: `Bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!answer.ok) throw new Error(`GitHub gave no OIDC token (HTTP ${answer.status})`);
  const { value } = await answer.json();
  console.log(`::add-mask::${value}`);
  return value;
}

async function report() {
  const answer = await fetch(`${env.DEMO_API}/api/demo/progress`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await oidcToken()}` },
    body: JSON.stringify({
      correlationId: env.CORRELATION_ID,
      workflow: env.WORKFLOW,
      step,
      totalSteps,
      status,
      message,
      runId: Number(env.GITHUB_RUN_ID),
      runUrl: `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`,
      ...(env.DEPLOYED_URL ? { deployedUrl: env.DEPLOYED_URL } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!answer.ok) throw new Error(`Zekt answered HTTP ${answer.status}`);
}

if (!env.DEMO_API) {
  console.log('::warning::The ZEKT_DEMO_API variable is not set, so the demo page sees no progress.');
} else {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await report();
      console.log(`Reported step ${step} of ${totalSteps}: ${status}`);
      break;
    } catch (error) {
      console.log(`::warning::Progress report failed (attempt ${attempt} of 3): ${error.message}`);
      if (attempt < 3) await new Promise((done) => setTimeout(done, 2_000));
    }
  }
}
