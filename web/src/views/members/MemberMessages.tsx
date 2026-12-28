import { useState } from 'react';
import { messagesApi } from '../../api/members';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useLoad } from '../../hooks/useLoad';
import { MessageDialog } from '../messages/MessageDialog';
import { MessageItem } from '../messages/MessageItem';

export function MemberMessages({ memberId }: { memberId: number }) {
  const { data: messages, loadError, reload } = useLoad(() => messagesApi.list({ memberId }));
  const [writing, setWriting] = useState(false);

  function sent(): void {
    setWriting(false);
    void reload();
  }

  return (
    <>
      <button type="button" onClick={() => setWriting(true)}>
        Write a message
      </button>
      <ErrorMessage message={loadError} />
      {messages?.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
      {messages?.length === 0 && <EmptyState>No messages yet.</EmptyState>}
      {writing && <MessageDialog memberId={memberId} onClose={() => setWriting(false)} onSent={sent} />}
    </>
  );
}
