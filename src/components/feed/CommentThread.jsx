import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CornerDownRight, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { postsApi } from '../../api/postsApi.js';
import { errMsg } from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { patchPostCaches } from '../../hooks/useFeed.js';
import { timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import Spinner from '../ui/Spinner.jsx';
import VerifiedBadge from '../ui/VerifiedBadge.jsx';

function Comment({ c, post, onReply, onDelete, nested }) {
  const { user, isAdmin } = useAuth();
  const canDelete = [c.authorId, post.authorId].map(String).includes(String(user._id)) || isAdmin;
  const a = c.author || {};
  return (
    <li className={`flex gap-2.5 ${nested ? 'ml-9' : ''}`}>
      <Link to={`/u/${a.username}`}><Avatar src={a.avatarUrl} name={a.fullName} size="sm" /></Link>
      <div className="min-w-0 flex-1">
        <div className="bg-bg rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center gap-1.5">
            <Link to={`/u/${a.username}`} className="text-sm font-semibold hover:underline truncate">{a.fullName}</Link>
            {a.isVerified && <VerifiedBadge size={13} />}
            <span className="text-xs text-ink-3">{a.roleTitle}</span>
          </div>
          <p className="text-sm text-ink whitespace-pre-wrap break-words">{c.text}</p>
        </div>
        <div className="flex items-center gap-4 px-2 mt-1 text-xs text-ink-3">
          <span>{timeAgo(c.createdAt)}</span>
          <button type="button" className="hover:text-ink font-medium" onClick={() => onReply(c, a)}>Reply</button>
          {canDelete && <button type="button" className="hover:text-danger flex items-center gap-1" onClick={() => onDelete(c._id)}><Trash2 size={12} />Delete</button>}
        </div>
      </div>
    </li>
  );
}

export default function CommentThread({ post }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  const { data, isPending } = useQuery({ queryKey: ['comments', post._id], queryFn: () => postsApi.comments(post._id) });
  const add = useMutation({
    mutationFn: (body) => postsApi.addComment(post._id, body),
    onSuccess: () => {
      setText(''); setReplyTo(null);
      qc.invalidateQueries({ queryKey: ['comments', post._id] });
      patchPostCaches(qc, post._id, (p) => ({ ...p, commentsCount: p.commentsCount + 1 }));
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const del = useMutation({
    mutationFn: (id) => postsApi.removeComment(post._id, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['comments', post._id] });
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['post', post._id] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  const comments = data?.comments || [];
  const top = comments.filter((c) => !c.parentCommentId);
  const repliesOf = (id) => comments.filter((c) => String(c.parentCommentId) === String(id));

  const startReply = (c, author) => { setReplyTo(c); setText(`@${author.username || author.fullName} `); };
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    add.mutate({ text: text.trim(), parentCommentId: replyTo?._id });
  };

  return (
    <div className="border-t border-line pt-4 space-y-4">
      {isPending && <div className="flex justify-center py-3 text-ink-3"><Spinner /></div>}
      {!isPending && top.length === 0 && <p className="text-sm text-ink-3 text-center">No comments yet — start the conversation.</p>}
      <ul className="space-y-3">
        {top.map((c) => (
          <li key={c._id} className="space-y-3">
            <ul><Comment c={c} post={post} onReply={startReply} onDelete={del.mutate} /></ul>
            {repliesOf(c._id).length > 0 && (
              <ul className="space-y-3">{repliesOf(c._id).map((r) => <Comment key={r._id} c={r} post={post} nested onReply={startReply} onDelete={del.mutate} />)}</ul>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={submit} className="flex gap-2.5 items-start">
        <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
        <div className="flex-1 min-w-0">
          {replyTo && (
            <p className="text-xs text-ink-3 mb-1 flex items-center gap-1">
              <CornerDownRight size={12} />Replying to {replyTo.author?.fullName}
              <button type="button" className="underline ml-1" onClick={() => { setReplyTo(null); setText(''); }}>cancel</button>
            </p>
          )}
          <div className="flex gap-2">
            <input className="input rounded-full" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" aria-label="Write a comment" maxLength={1500} />
            <button className="btn-primary !px-3" disabled={add.isPending || !text.trim()} aria-label="Send comment">{add.isPending ? <Spinner size={16} /> : <Send size={16} />}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
