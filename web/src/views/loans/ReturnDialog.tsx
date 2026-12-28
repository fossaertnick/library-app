import { loansApi } from '../../api/lending';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { LabelOptions } from '../../components/LabelOptions';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { count } from '../../lib/format';
import { CONDITION_LABELS } from '../../types/books';
import type { Loan, ReturnCheck, ReturnResult } from '../../types/lending';

interface Props {
  loan: Loan;
  onClose: () => void;
  onReturned: (result: ReturnResult) => void;
}

export function ReturnDialog({ loan, onClose, onReturned }: Props) {
  const { busy, error, run } = useAction();
  const { form, text, number } = useForm<ReturnCheck>({ condition: 'good', damageAmount: 5 });
  const isDamaged = form.condition === 'damaged';

  const takeBack = () =>
    run(async () => {
      const damageAmount = isDamaged ? form.damageAmount : 0;
      onReturned(await loansApi.return(loan.barcode, { condition: form.condition, damageAmount }));
    });

  return (
    <BaseDialog title={`Return ${loan.title}`} onClose={onClose}>
      <Form onSubmit={takeBack}>
        {loan.daysLate > 0 && (
          <p>
            This book is {count(loan.daysLate, 'day')} late; {loan.memberName} gets a fine.
          </p>
        )}
        <label>
          How does the book look?
          <select {...text('condition')}>
            <LabelOptions labels={CONDITION_LABELS} />
          </select>
        </label>
        {isDamaged && (
          <label>
            Fine for the damage (€) <input {...number('damageAmount')} min={0} step={0.01} required />
          </label>
        )}
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Take back
        </button>
      </Form>
    </BaseDialog>
  );
}
