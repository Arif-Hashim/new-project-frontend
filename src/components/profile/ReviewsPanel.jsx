import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { reviewsApi } from '../../api/miscApi.js';
import { errMsg } from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Rating from '../ui/Rating.jsx';
import Spinner from '../ui/Spinner.jsx';

export default function ReviewsPanel({ user, isSelf }) {
  const { user: me, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const { data, isPending } = useQuery({ queryKey: ['reviews', user._id], queryFn: () => reviewsApi.forUser(user._id, { limit: 30 }) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['reviews', user._id] }); qc.invalidateQueries({ queryKey: ['profile'] }); };

  const submit = useMutation({
    mutationFn: () => reviewsApi.submit({ targetUserId: user._id, rating, comment }),
    onSuccess: () => { toast.success('Review saved'); setRating(0); setComment(''); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({ mutationFn: reviewsApi.remove, onSuccess: refresh, onError: (e) => toast.error(errMsg(e)) });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Choose a star rating');
    return submit.mutate();
  };

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center gap-4">
        <p className="text-4xl font-bold mono">{user.ratingAvg ? user.ratingAvg.toFixed(1) : '—'}</p>
        <div><Rating value={user.ratingAvg} /><p className="text-xs text-ink-3 mt-1">{user.ratingCount} review{user.ratingCount === 1 ? '' : 's'}</p></div>
      </div>

      {!isSelf && (
        <form onSubmit={onSubmit} className="card p-4 space-y-3">
          <h3 className="font-semibold text-sm">Leave a review</h3>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="h-10 w-10 flex items-center justify-center">
                <Star size={26} className={n <= rating ? 'fill-warn text-warn' : 'text-ink-3'} />
              </button>
            ))}
          </div>
          <textarea className="input" placeholder="How was your experience?" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1500} aria-label="Review text" />
          <button className="btn-primary" disabled={submit.isPending}>{submit.isPending && <Spinner size={14} />}Submit review</button>
          <p className="text-xs text-ink-3">You can review someone after exchanging messages. Submitting again updates your review.</p>
        </form>
      )}

      {isPending && <div className="skeleton h-24" />}
      {data?.items.length === 0 && <EmptyState icon={Star} title="No reviews yet" text={isSelf ? 'Reviews from your clients will appear here.' : 'Be the first to leave a review.'} />}
      <ul className="space-y-3">
        {data?.items.map((r) => (
          <li key={r._id} className="card p-4">
            <div className="flex items-start gap-3">
              <Avatar src={r.reviewer?.avatarUrl} name={r.reviewer?.fullName} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/u/${r.reviewer?.username}`} className="text-sm font-semibold hover:underline truncate">{r.reviewer?.fullName}</Link>
                  <span className="text-xs text-ink-3 shrink-0">{timeAgo(r.createdAt)}</span>
                </div>
                <Rating value={r.rating} size={12} />
                <p className="text-sm text-ink-2 mt-1.5 whitespace-pre-wrap break-words">{r.comment}</p>
              </div>
              {(String(r.reviewerId) === String(me._id) || isAdmin) && (
                <button type="button" className="p-2 text-ink-3 hover:text-danger" onClick={() => remove.mutate(r._id)} aria-label="Delete review"><Trash2 size={15} /></button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
