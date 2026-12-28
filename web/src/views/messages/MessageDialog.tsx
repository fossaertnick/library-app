import { messagesApi } from '../../api/members';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { MEMBER_TYPE_LABELS } from '../../types/members';

/** With a member the message goes to that member; without, to everybody or to one type of members. */
export function MessageDialog(props: { memberId?: number; onClose: () => void; onSent: (number: number) => void }) {
  const { memberId } = props;
  const { busy, error, run } = useAction();
  const { form, text } = useForm({ subject: '', body: '', type: '' });

  const send = () => run(async () => props.onSent((await messagesApi.send({ ...form, memberId })).sent));

  return (
    <BaseDialog title="New message" onClose={props.onClose}>
      <Form onSubmit={send}>
        {memberId === undefined && (
          <label>
            To
            <select {...text('type')}>
              <option value="">All members</option>
              {Object.entries(MEMBER_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label} members
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Subject <input {...text('subject')} required maxLength={120} />
        </label>
        <label>
          Message <textarea {...text('body')} rows={5} required />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Send
        </button>
      </Form>
    </BaseDialog>
  );
}
