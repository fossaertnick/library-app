import { useState } from 'react';
import { loansApi } from '../../api/lending';
import { membersApi } from '../../api/members';
import { ErrorMessage } from '../../components/ErrorMessage';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import { count, day, euro } from '../../lib/format';
import type { Loan } from '../../types/lending';
import type { Member } from '../../types/members';
import { ScanField } from './ScanField';

export function LendPanel() {
  const { busy, error, run } = useAction();
  const [member, setMember] = useState<Member | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [lent, setLent] = useState<Loan[]>([]);

  /** Another member: start with an empty list and check whether this member can borrow. */
  function choose(chosen: Member | null): void {
    setMember(chosen);
    setLent([]);
    setProblem(null);
    void run(async () => {
      if (chosen) setProblem(await membersApi.borrowProblem(chosen.id));
    });
  }

  async function lend(barcode: string): Promise<void> {
    if (!member) return;
    await run(async () => {
      const loan = await loansApi.lend(member.id, barcode);
      setLent((loans) => [loan, ...loans]);
      setProblem(await membersApi.borrowProblem(member.id));
    });
  }

  return (
    <div className="panel">
      <h3>1. Member</h3>
      <MemberPicker selected={member} onSelect={choose} />
      {member && (
        <p className="small muted">
          {count(member.loans + lent.length, 'book')} at home{member.owes > 0 && ` · owes ${euro(member.owes)}`}
        </p>
      )}
      <ErrorMessage message={problem ?? ''} />

      {member && (
        <>
          <h3>2. Books</h3>
          <ScanField
            label="Scan or type a barcode"
            button="Check out"
            disabled={busy || problem !== null}
            onScan={lend}
          />
          <ErrorMessage message={error} />
          <ul className="plain">
            {lent.map((loan) => (
              <li key={loan.id}>
                ✓ <strong>{loan.title}</strong> <span className="muted">back on {day(loan.dueOn)}</span>
              </li>
            ))}
          </ul>
          {lent.length > 0 && (
            <button type="button" onClick={() => choose(null)}>
              Next member
            </button>
          )}
        </>
      )}
    </div>
  );
}
