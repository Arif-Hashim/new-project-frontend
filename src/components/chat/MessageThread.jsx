import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCheck, Paperclip, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { useChat } from '../../hooks/useChat.js';
import { formatTime } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import Spinner from '../ui/Spinner.jsx';
import OfferCard from './OfferCard.jsx';
import OfferComposer from './OfferComposer.jsx';

export default function MessageThread({ conversation, onBack, initialDraft = '', initialOffer = null }) {
  const { user } = useAuth();
  const { isOnline } = useSocket();
  const { messages, hasMore, loading, typing, send, notifyTyping, loadOlder } = useChat(conversation._id);
  const [text, setText] = useState(initialDraft);
  const [offer, setOffer] = useState(initialOffer);
  const [composerOpen, setComposerOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const other = conversation.other || {};
  const online = isOnline(other._id);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages.length, typing]);

  const submit = async (e) => {
    e?.preventDefault();
    if (sending || (!text.trim() && !offer)) return;
    setSending(true);
    const ok = await send(text.trim(), offer || undefined);
    setSending(false);
    if (ok) { setText(''); setOffer(null); }
  };

  const lastMineIdx = messages.reduce((acc, m, i) => (m.senderId === user._id ? i : acc), -1);

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-3 px-3 py-2.5 border-b border-line shrink-0">
        <button type="button" onClick={onBack} className="md:hidden h-10 w-10 flex items-center justify-center rounded-xl hover:bg-elevated" aria-label="Back to conversations"><ArrowLeft size={20} /></button>
        <Link to={`/u/${other.username}`} className="flex items-center gap-3 min-w-0">
          <Avatar src={other.avatarUrl} name={other.fullName} online={online} />
          <div className="min-w-0">
            <p className="font-semibold truncate leading-tight">{other.fullName}</p>
            <p className="text-xs text-ink-3" aria-live="polite">{typing ? <span className="text-accent">typing…</span> : online ? <span className="text-accent">Online</span> : other.roleTitle}</p>
          </div>
        </Link>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2" role="log" aria-live="polite">
        {hasMore && <div className="text-center"><button type="button" className="btn-ghost btn-sm" onClick={loadOlder}>Load earlier messages</button></div>}
        {loading && <div className="flex justify-center py-10 text-ink-3"><Spinner /></div>}
        {!loading && messages.length === 0 && <p className="text-center text-sm text-ink-3 py-10">No messages yet. Say hello!</p>}
        {messages.map((m, i) => {
          const mine = m.senderId === user._id;
          return (
            <div key={m._id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] sm:max-w-[70%] space-y-1.5 ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                {m.offerCard && <OfferCard offer={m.offerCard} mine={mine} />}
                {m.text && <p className={`px-3.5 py-2 rounded-2xl text-[15px] whitespace-pre-wrap break-words ${mine ? 'bg-primary text-white rounded-br-md' : 'bg-elevated rounded-bl-md'}`}>{m.text}</p>}
              </div>
              <span className="text-[10px] text-ink-3 mt-0.5 px-1 flex items-center gap-1">
                {formatTime(m.createdAt)}
                {mine && i === lastMineIdx && m.readBy?.includes(other._id) && <span className="text-accent flex items-center gap-0.5"><CheckCheck size={12} />Seen</span>}
              </span>
            </div>
          );
        })}
        {typing && <div className="flex"><span className="px-4 py-2.5 rounded-2xl rounded-bl-md bg-elevated inline-flex gap-1" aria-label="typing"><i className="h-1.5 w-1.5 rounded-full bg-ink-3 animate-bounce" /><i className="h-1.5 w-1.5 rounded-full bg-ink-3 animate-bounce [animation-delay:150ms]" /><i className="h-1.5 w-1.5 rounded-full bg-ink-3 animate-bounce [animation-delay:300ms]" /></span></div>}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="border-t border-line p-3 space-y-2 shrink-0">
        {offer && (
          <div className="flex items-start gap-2">
            <div className="flex-1"><OfferCard offer={offer} mine /></div>
            <button type="button" onClick={() => setOffer(null)} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-elevated" aria-label="Remove offer card"><X size={16} /></button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <button type="button" onClick={() => setComposerOpen(true)} className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl text-ink-2 hover:bg-elevated" aria-label="Send service or custom offer" title="Send service / custom offer"><Paperclip size={20} /></button>
          <textarea
            rows={1} value={text} aria-label="Message"
            onChange={(e) => { setText(e.target.value); notifyTyping(); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
            placeholder="Type a message…" className="input resize-none !min-h-[44px] max-h-32 rounded-2xl py-[11px]" maxLength={4000}
          />
          <button className="btn-primary !px-3.5 !h-11 shrink-0" disabled={sending || (!text.trim() && !offer)} aria-label="Send message">{sending ? <Spinner size={18} /> : <Send size={18} />}</button>
        </div>
      </form>
      <OfferComposer open={composerOpen} onClose={() => setComposerOpen(false)} onAttach={setOffer} />
    </div>
  );
}
