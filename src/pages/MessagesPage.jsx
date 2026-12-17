import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useConversations } from '../hooks/useChat.js';
import ConversationList from '../components/chat/ConversationList.jsx';
import MessageThread from '../components/chat/MessageThread.jsx';

export default function MessagesPage() {
  const [sp, setSp] = useSearchParams();
  const location = useLocation();
  const activeId = sp.get('c') || '';
  const [search, setSearch] = useState('');
  const { data: items, isPending } = useConversations();

  // A brand-new thread isn't in the inbox until its first message, so fall back to router state.
  const fromState = location.state?.conversation;
  const active = items?.find((c) => c._id === activeId) || (fromState?._id === activeId ? fromState : null);
  const isFresh = fromState?._id === activeId;

  return (
    <div className="card flex overflow-hidden h-[calc(100dvh-10rem)] lg:h-[calc(100vh-7.5rem)] min-h-[420px]">
      <div className={`${activeId ? 'hidden md:block' : 'block'} w-full md:w-80 shrink-0 md:border-r border-line`}>
        <ConversationList items={items} loading={isPending} activeId={activeId} search={search} setSearch={setSearch} onSelect={(c) => setSp({ c: c._id })} />
      </div>
      <div className={`${activeId ? 'flex' : 'hidden md:flex'} flex-1 min-w-0 flex-col`}>
        {active ? (
          <MessageThread
            key={active._id} conversation={active} onBack={() => setSp({})}
            initialDraft={isFresh ? location.state?.draft || '' : ''} initialOffer={isFresh ? location.state?.offer || null : null}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-ink-2">
            <div className="h-14 w-14 rounded-2xl bg-elevated flex items-center justify-center mb-4"><MessageCircle size={26} /></div>
            <h2 className="font-semibold text-ink text-lg">{activeId ? 'Conversation not found' : 'Select a conversation'}</h2>
            <p className="text-sm mt-1 max-w-xs">{activeId ? 'Open it from your inbox or message the person again from their profile.' : 'Choose a chat on the left, or message someone from Explore.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
