import { useState } from 'react';
import { messagesApi } from '../../api/members';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LabelOptions } from '../../components/LabelOptions';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import { MESSAGE_KIND_LABELS, type MessageKind } from '../../types/members';
import { MessageDialog } from './MessageDialog';
import { MessageItem } from './MessageItem';

export function MessagesView() {
  const [kind, setKind] = useState<MessageKind | ''>('');
  const [writing, setWriting] = useState(false);
  const [notice, setNotice] = useState('');
  const { data: messages, loadError, reload } = useLoad(() => messagesApi.list({ kind }), [kind]);

  function sent(number: number): void {
    setWriting(false);
    setNotice(`Sent to ${count(number, 'member')}.`);
    void reload();
  }

  return (
    <>
      <PageHeader title="Messages" subtitle="Everything the library sent to its members.">
        <button type="button" className="primary" onClick={() => setWriting(true)}>
          New message
        </button>
      </PageHeader>
      <select value={kind} onChange={(event) => setKind(event.target.value as MessageKind | '')} aria-label="Kind">
        <option value="">All kinds</option>
        <LabelOptions labels={MESSAGE_KIND_LABELS} />
      </select>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage message={loadError} />
      {messages?.map((message) => (
        <MessageItem key={message.id} message={message} showMember />
      ))}
      {messages?.length === 0 && <EmptyState>No messages found.</EmptyState>}
      {writing && <MessageDialog onClose={() => setWriting(false)} onSent={sent} />}
    </>
  );
}
