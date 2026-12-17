import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Flag, Heart, MapPin, MessageCircle, MoreHorizontal, Share2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { postTypeOf } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDeletePost, useTogglePostLike, useTogglePostSave } from '../../hooks/useFeed.js';
import { timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import VerifiedBadge from '../ui/VerifiedBadge.jsx';
import ConfirmModal from '../ui/ConfirmModal.jsx';
import MediaGrid from './MediaGrid.jsx';
import CommentThread from './CommentThread.jsx';
import ReportModal from './ReportModal.jsx';

export default function PostCard({ post, defaultOpenComments = false }) {
  const { user, isAdmin } = useAuth();
  const like = useTogglePostLike();
  const save = useTogglePostSave();
  const del = useDeletePost();
  const [showComments, setShowComments] = useState(defaultOpenComments);
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const a = post.author || {};
  const type = postTypeOf(post.postType);
  const own = String(post.authorId) === String(user._id);

  const share = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Post by ${a.fullName}`, url }); return; } catch { /* cancelled */ }
    }
    try { await navigator.clipboard.writeText(url); toast.success('Link copied'); } catch { toast.error('Could not copy link'); }
  };

  const action = 'flex items-center justify-center gap-2 flex-1 min-h-[44px] rounded-xl text-sm font-medium text-ink-2 hover:bg-elevated hover:text-ink transition';

  return (
    <article className="card p-4 space-y-3">
      <header className="flex items-start gap-3">
        <Link to={`/u/${a.username}`}><Avatar src={a.avatarUrl} name={a.fullName} size="md" status={a.availabilityStatus} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link to={`/u/${a.username}`} className="font-semibold hover:underline truncate">{a.fullName}</Link>
            {a.isVerified && <VerifiedBadge />}
            <RoleBadge category={a.primaryCategory} label={a.roleTitle} />
          </div>
          <p className="text-xs text-ink-3 mt-0.5 flex items-center gap-1.5 flex-wrap">
            <span>{timeAgo(post.createdAt)}</span>
            {post.city && <><span>·</span><span className="inline-flex items-center gap-0.5"><MapPin size={11} />{post.city}{post.area ? `, ${post.area}` : ''}</span></>}
          </p>
        </div>
        <span className={`chip ${type.cls} shrink-0`}>{type.label}</span>
        <div className="relative">
          <button type="button" className="h-9 w-9 flex items-center justify-center rounded-lg text-ink-3 hover:bg-elevated" onClick={() => setMenu((m) => !m)} aria-label="More options" aria-expanded={menu}><MoreHorizontal size={18} /></button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div className="absolute right-0 mt-1 w-44 z-20 bg-elevated border border-line-strong rounded-xl shadow-xl p-1">
                <button type="button" className="w-full flex items-center gap-2 px-3 min-h-[40px] rounded-lg text-sm hover:bg-surface" onClick={() => { setMenu(false); share(); }}><Share2 size={15} />Copy link</button>
                {!own && <button type="button" className="w-full flex items-center gap-2 px-3 min-h-[40px] rounded-lg text-sm hover:bg-surface" onClick={() => { setMenu(false); setReporting(true); }}><Flag size={15} />Report</button>}
                {(own || isAdmin) && <button type="button" className="w-full flex items-center gap-2 px-3 min-h-[40px] rounded-lg text-sm text-danger hover:bg-danger/10" onClick={() => { setMenu(false); setConfirming(true); }}><Trash2 size={15} />Delete</button>}
              </div>
            </>
          )}
        </div>
      </header>

      <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{post.content}</p>
      <MediaGrid media={post.mediaUrls} />

      {(post.likesCount > 0 || post.commentsCount > 0) && (
        <div className="flex justify-between text-xs text-ink-3 px-1">
          <span>{post.likesCount > 0 && `${post.likesCount} like${post.likesCount > 1 ? 's' : ''}`}</span>
          <button type="button" className="hover:underline" onClick={() => setShowComments((s) => !s)}>{post.commentsCount > 0 && `${post.commentsCount} comment${post.commentsCount > 1 ? 's' : ''}`}</button>
        </div>
      )}

      <div className="flex gap-1 border-t border-line pt-2">
        <button type="button" className={`${action} ${post.liked ? '!text-rose-400' : ''}`} onClick={() => like.mutate(post._id)} aria-pressed={post.liked}>
          <Heart size={18} className={post.liked ? 'fill-rose-400' : ''} /><span className="hidden sm:inline">Like</span>
        </button>
        <button type="button" className={action} onClick={() => setShowComments((s) => !s)} aria-expanded={showComments}><MessageCircle size={18} /><span className="hidden sm:inline">Comment</span></button>
        <button type="button" className={`${action} ${post.saved ? '!text-blue-400' : ''}`} onClick={() => save.mutate(post._id)} aria-pressed={post.saved}>
          <Bookmark size={18} className={post.saved ? 'fill-blue-400' : ''} /><span className="hidden sm:inline">Save</span>
        </button>
        <button type="button" className={action} onClick={share}><Share2 size={18} /><span className="hidden sm:inline">Share</span></button>
      </div>

      {showComments && <CommentThread post={post} />}
      <ReportModal open={reporting} onClose={() => setReporting(false)} targetType="post" targetId={post._id} />
      <ConfirmModal open={confirming} onClose={() => setConfirming(false)} title="Delete post?" text="This will permanently remove the post and its comments." confirmLabel="Delete" loading={del.isPending} onConfirm={() => del.mutate(post._id, { onSuccess: () => setConfirming(false) })} />
    </article>
  );
}
