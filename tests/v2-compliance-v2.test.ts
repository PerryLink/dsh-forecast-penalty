import { describe, it, expect } from 'vitest';
import { runForecastPenaltyCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-forecast-penalty v2 compliance', () => {
  it('warns when forecast deviation exceeds 5% exempt band', () => {
    const res = runForecastPenaltyCheckV2(
      { docId: 'FP-1', text: 'Wind farm curve', fields: { forecastDeviationPct: 8.5 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.deterministicFindings[0]?.ruleId).toBe('GRID-DEV-CAP-01');
  });
});
