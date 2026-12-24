import { describe, expect, it } from 'vitest';
import { testContext } from '../../testing/fixtures.js';
import { DEFAULT_SETTINGS } from './settings.model.js';
import { resetSettings, saveSettings } from './settings.service.js';

describe('settings', () => {
  it('saves valid settings and puts the default back', () => {
    const { ctx } = testContext();
    saveSettings(ctx, { ...DEFAULT_SETTINGS, finePerDay: 0.5 });
    expect(ctx.store.settings.finePerDay).toBe(0.5);
    expect(resetSettings(ctx).finePerDay).toBe(DEFAULT_SETTINGS.finePerDay);
  });

  it('refuses a rule outside the limits and keeps the old settings', () => {
    const { ctx } = testContext();
    const rules = { ...DEFAULT_SETTINGS.rules, youth: { maxLoans: 0, loanDays: 21, maxRenewals: 1 } };
    expect(() => saveSettings(ctx, { ...DEFAULT_SETTINGS, rules })).toThrow(/Loans for youth/);
    expect(ctx.store.settings).toEqual(DEFAULT_SETTINGS);
  });
});
