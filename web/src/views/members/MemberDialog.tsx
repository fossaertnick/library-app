import { membersApi } from '../../api/members';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { LabelOptions } from '../../components/LabelOptions';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { MEMBER_TYPE_LABELS, type Member, type MemberInput } from '../../types/members';

export function MemberDialog(props: { member?: Member; onClose: () => void; onSaved: (member: Member) => void }) {
  const { member } = props;
  const { busy, error, run } = useAction();
  const { form, text } = useForm<MemberInput>({
    name: member?.name ?? '',
    email: member?.email ?? '',
    phone: member?.phone ?? '',
    type: member?.type ?? 'adult',
    notes: member?.notes ?? '',
  });

  const save = () =>
    run(async () => props.onSaved(member ? await membersApi.update(member.id, form) : await membersApi.register(form)));

  return (
    <BaseDialog title={member ? 'Edit member' : 'New member'} onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Name <input {...text('name')} required maxLength={100} />
        </label>
        <label>
          E-mail <input {...text('email')} type="email" required />
        </label>
        <div className="fields">
          <label>
            Phone <input {...text('phone')} type="tel" />
          </label>
          <label>
            Type
            <select {...text('type')}>
              <LabelOptions labels={MEMBER_TYPE_LABELS} />
            </select>
          </label>
        </div>
        <label>
          Notes for the staff <textarea {...text('notes')} rows={2} />
        </label>
        {!member && <p className="muted small">The membership starts today and lasts a year.</p>}
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          {member ? 'Save' : 'Register'}
        </button>
      </Form>
    </BaseDialog>
  );
}
