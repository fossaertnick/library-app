import type { Context } from '../../context.js';
import { Input } from '../../lib/input.js';
import { record } from '../activity/activity.service.js';
import { MEMBER_TYPES } from '../members/member.model.js';
import { DEFAULT_SETTINGS, type LendingRule, type Settings } from './settings.model.js';

/** Replaces all settings. New rules count for new loans only; the due date of a running loan stays. */
export function saveSettings(ctx: Context, body: unknown): Settings {
  const input = new Input(body);
  const rules = new Input(input.raw('rules'));
  const ruleFor = (type: string): LendingRule => {
    const rule = new Input(rules.raw(type));
    return {
      maxLoans: rule.int('maxLoans', `Loans for ${type}`, 1, 50),
      loanDays: rule.int('loanDays', `Days for ${type}`, 1, 90),
      maxRenewals: rule.int('maxRenewals', `Renewals for ${type}`, 0, 10),
    };
  };

  ctx.store.settings = {
    libraryName: input.text('libraryName', 'The name of the library', 80),
    rules: Object.fromEntries(MEMBER_TYPES.map((type) => [type, ruleFor(type)])) as Settings['rules'],
    finePerDay: input.amount('finePerDay', 'The fine per day', 5),
    maxFinePerLoan: input.amount('maxFinePerLoan', 'The highest fine', 100),
    blockAboveAmount: input.amount('blockAboveAmount', 'The blocking amount', 500),
    holdPickupDays: input.int('holdPickupDays', 'The pick-up time', 1, 30),
    maxHolds: input.int('maxHolds', 'The number of holds', 0, 25),
    reminderDaysBefore: input.int('reminderDaysBefore', 'The reminder', 0, 14),
  };
  record(ctx, 'settings', 'Settings changed');
  return ctx.store.settings;
}

export function resetSettings(ctx: Context): Settings {
  ctx.store.settings = structuredClone(DEFAULT_SETTINGS);
  record(ctx, 'settings', 'Settings put back to the default');
  return ctx.store.settings;
}
