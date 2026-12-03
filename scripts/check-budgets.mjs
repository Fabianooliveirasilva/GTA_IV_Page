// Checks the build in dist/ against the size budgets. Usage: npm run build && npm run budgets
import { resolve } from 'node:path';
import { budgetReport, measureDist } from './budgets/lib.ts';

const report = budgetReport(await measureDist(resolve(import.meta.dirname, '../dist')));
for (const { ok, line } of report) console.log(`${ok ? 'ok  ' : 'OVER'} ${line}`);
if (report.some((item) => !item.ok)) process.exitCode = 1;
