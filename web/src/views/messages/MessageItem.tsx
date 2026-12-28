import { useState } from 'react';
import { Link } from 'react-router-dom';
import { messagesApi } from '../../api/members';
import { StatusBadge } from '../../components/StatusBadge';
import { moment } from '../../lib/format';
import { MESSAGE_KIND_LABELS, type Message } from '../../types/members';

export function MessageItem({ message, showMember }: { message: Message; showMember?: boolean }) {
  const [isRead, setIsRead] = useState(message.readAt !== null);

  async function markRead(): Promise<void> {
    await messagesApi.markRead(message.id);
    setIsRead(true);
  }

  return (
    <article className={isRead ? 'message' : 'message unread'}>
      <div className="spread">
        <span className="row">
          <StatusBadge>{MESSAGE_KIND_LABELS[message.kind]}</StatusBadge>
          <strong>{message.subject}</strong>
        </span>
        <span className="muted small">{moment(message.sentAt)}</span>
      </div>
      <p>{message.body}</p>
      <div className="spread small">
        {showMember && (
          <span>
            To <Link to={`/members/${message.memberId}`}>{message.memberName}</Link>
          </span>
        )}
        {!isRead && (
          <button type="button" className="link" onClick={markRead}>
            Mark as read
          </button>
        )}
      </div>
    </article>
  );
}
