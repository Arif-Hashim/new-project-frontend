import { useNavigate } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Briefcase, CheckCheck, ClipboardCheck, CornerDownRight, Heart, MessageCircle, MessageSquare, Star } from 'lucide-react';
import { notificationsApi } from '../api/miscApi.js';
import { timeAgo } from '../utils/format.js';
import Avatar from '../components/ui/Avatar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { RowSkeleton } from '../components/ui/Skeletons.jsx';

const ICONS = { like: Heart, comment: MessageSquare, reply: CornerDownRight, message: MessageCircle, job_application: Briefcase, application_status: ClipboardCheck, review: Star, system: Bell };

export default function NotificationsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const q = useInfiniteQuery({
    queryKey: ['notifications', 'list'],
    queryFn: ({ pageParam }) => notificationsApi.list({ page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (l) => (l.hasMore ? l.page + 1 : undefined),
  });
  const items = q.data?.pages.flatMap((p) => p.items) || [];
  const unread = q.data?.pages[0]?.unreadCount || 0;
  const refresh = () => qc.invalidateQueries({ queryKey: ['notifications'] });
  const readAll = useMutation({ mutationFn: notificationsApi.readAll, onSuccess: refresh });
  const readOne = useMutation({ mutationFn: notificationsApi.read, onSuccess: refresh });

  const open = (n) => { if (!n.isRead) readOne.mutate(n._id); if (n.linkUrl) navigate(n.linkUrl); };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Notifications" subtitle={unread ? `${unread} unread` : 'You are all caught up'}
        action={unread > 0 && <button type="button" className="btn-outline btn-sm shrink-0" onClick={() => readAll.mutate()}><CheckCheck size={14} />Mark all read</button>} />
      {q.isPending && <div className="card"><RowSkeleton rows={6} /></div>}
      {q.isSuccess && items.length === 0 && <EmptyState icon={Bell} title="No notifications yet" text="Likes, comments, messages, applications and reviews will show up here." />}
      {items.length > 0 && (
        <ul className="card divide-y divide-line overflow-hidden">
          {items.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            return (
              <li key={n._id}>
                <button type="button" onClick={() => open(n)} className={`w-full flex items-start gap-3 p-4 text-left min-h-[64px] hover:bg-surface-hover ${n.isRead ? '' : 'bg-primary/5'}`}>
                  <span className="relative shrink-0">
                    <Avatar src={n.actorId?.avatarUrl} name={n.actorId?.fullName} size="md" />
                    <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-elevated border border-bg flex items-center justify-center text-accent"><Icon size={11} /></span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{n.title}</span>
                    <span className="block text-sm text-ink-2 break-words">{n.message}</span>
                    <span className="block text-xs text-ink-3 mt-1">{timeAgo(n.updatedAt || n.createdAt)}</span>
                  </span>
                  {!n.isRead && <span className="h-2.5 w-2.5 rounded-full bg-primary mt-2 shrink-0" aria-label="Unread" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore hasNextPage={q.hasNextPage} isFetching={q.isFetchingNextPage} onLoad={q.fetchNextPage} />
    </div>
  );
}
