import { useState } from 'react';
import { settingsApi } from '../../api/library';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import type { LendingRule, Settings } from '../../types/library';
import { MEMBER_TYPE_LABELS, type MemberType } from '../../types/members';
import { NumberInput } from './NumberInput';

const MEMBER_TYPES = Object.keys(MEMBER_TYPE_LABELS) as MemberType[];

export function SettingsView() {
  const { busy, error, run } = useAction();
  const { data: settings, setData: setSettings, loadError } = useLoad(settingsApi.get);
  const [notice, setNotice] = useState('');

  if (!settings) return <ErrorMessage message={loadError} />;

  const set = (values: Partial<Settings>) => setSettings({ ...settings, ...values });
  const setRule = (type: MemberType, values: Partial<LendingRule>) =>
    set({ rules: { ...settings.rules, [type]: { ...settings.rules[type], ...values } } });

  const save = () =>
    run(async () => {
      setNotice('');
      setSettings(await settingsApi.save(settings));
      setNotice('Saved. New rules count for new loans.');
    });

  async function reset(): Promise<void> {
    if (!confirm('Put every setting back to the default?')) return;
    await run(async () => {
      setSettings(await settingsApi.reset());
      setNotice('The default settings are back.');
    });
  }

  return (
    <>
      <PageHeader title="Settings" />
      <Form onSubmit={save}>
        <label>
          Name of the library
          <input value={settings.libraryName} onChange={(e) => set({ libraryName: e.target.value })} required />
        </label>

        <h2>Lending</h2>
        <table>
          <thead>
            <tr>
              <th>Members</th>
              <th>Books at the same time</th>
              <th>Days per loan</th>
              <th>Renewals</th>
            </tr>
          </thead>
          <tbody>
            {MEMBER_TYPES.map((type) => {
              const rule = settings.rules[type];
              return (
                <tr key={type}>
                  <td>{MEMBER_TYPE_LABELS[type]}</td>
                  <td>
                    <NumberInput
                      label="Books at the same time"
                      value={rule.maxLoans}
                      onChange={(maxLoans) => setRule(type, { maxLoans })}
                      min={1}
                      max={50}
                    />
                  </td>
                  <td>
                    <NumberInput
                      label="Days per loan"
                      value={rule.loanDays}
                      onChange={(loanDays) => setRule(type, { loanDays })}
                      min={1}
                      max={90}
                    />
                  </td>
                  <td>
                    <NumberInput
                      label="Renewals"
                      value={rule.maxRenewals}
                      onChange={(maxRenewals) => setRule(type, { maxRenewals })}
                      min={0}
                      max={10}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h2>Fines</h2>
        <div className="fields">
          <label>
            Per day late (€)
            <NumberInput
              value={settings.finePerDay}
              onChange={(finePerDay) => set({ finePerDay })}
              min={0}
              step={0.05}
            />
          </label>
          <label>
            At most per loan (€)
            <NumberInput
              value={settings.maxFinePerLoan}
              onChange={(maxFinePerLoan) => set({ maxFinePerLoan })}
              min={0}
              step={0.5}
            />
          </label>
          <label>
            No loans above (€)
            <NumberInput
              value={settings.blockAboveAmount}
              onChange={(blockAboveAmount) => set({ blockAboveAmount })}
              min={0}
              step={0.5}
            />
          </label>
        </div>

        <h2>Holds and reminders</h2>
        <div className="fields">
          <label>
            Days to collect a hold
            <NumberInput
              value={settings.holdPickupDays}
              onChange={(holdPickupDays) => set({ holdPickupDays })}
              min={1}
              max={30}
            />
          </label>
          <label>
            Holds per member
            <NumberInput value={settings.maxHolds} onChange={(maxHolds) => set({ maxHolds })} min={0} max={25} />
          </label>
          <label>
            Reminder, days before
            <NumberInput
              value={settings.reminderDaysBefore}
              onChange={(reminderDaysBefore) => set({ reminderDaysBefore })}
              min={0}
              max={14}
            />
          </label>
        </div>

        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        <ErrorMessage message={error} />
        <div className="row">
          <button type="submit" className="primary" disabled={busy}>
            Save settings
          </button>
          <button type="button" disabled={busy} onClick={reset}>
            Back to the default
          </button>
        </div>
      </Form>
    </>
  );
}
