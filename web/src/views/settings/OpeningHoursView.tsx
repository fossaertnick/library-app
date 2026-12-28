import { useState } from 'react';
import { settingsApi } from '../../api/library';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import { count, day } from '../../lib/format';

export function OpeningHoursView() {
  const { busy, error, run } = useAction();
  const { data, loadError, reload } = useLoad(settingsApi.openingHours);
  const { form, set, text } = useForm({ date: '', reason: '' });
  const [notice, setNotice] = useState('');

  const add = () =>
    run(async () => {
      const { movedLoans } = await settingsApi.addClosingDay(form.date, form.reason);
      setNotice(movedLoans > 0 ? `${count(movedLoans, 'loan')} moved to the next open day.` : 'Closing day added.');
      set({ date: '', reason: '' });
      await reload();
    });

  const remove = (id: number) =>
    run(async () => {
      await settingsApi.removeClosingDay(id);
      await reload();
    });

  return (
    <>
      <PageHeader title="Opening hours" subtitle="No book is ever due on a day the library is closed." />
      <ErrorMessage message={loadError} />
      {data && (
        <>
          <table className="narrow">
            <tbody>
              {data.week.map((row) => (
                <tr key={row.day}>
                  <td>{row.day}</td>
                  <td>{row.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>Closing days</h2>
          <Form className="row" onSubmit={add}>
            <input {...text('date')} type="date" required aria-label="Date" />
            <input {...text('reason')} placeholder="Reason" required aria-label="Reason" />
            <button type="submit" className="primary" disabled={busy}>
              Add closing day
            </button>
          </Form>
          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}
          <ErrorMessage message={error} />
          <ul className="plain lined">
            {data.closingDays.map((closing) => (
              <li key={closing.id} className="spread">
                <span>
                  {day(closing.date)} <span className="muted">{closing.reason}</span>
                </span>
                <button type="button" disabled={busy} onClick={() => remove(closing.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          {data.closingDays.length === 0 && <p className="muted">No closing days planned.</p>}
        </>
      )}
    </>
  );
}
