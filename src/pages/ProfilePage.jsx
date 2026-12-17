import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, ShoppingBag, UserX } from 'lucide-react';
import { servicesApi } from '../api/marketplaceApi.js';
import { useRoleProfile } from '../hooks/useRoleProfile.js';
import { flattenPages, useFeed } from '../hooks/useFeed.js';
import { useAuth } from '../context/AuthContext.jsx';
import ProfileHeader from '../components/profile/ProfileHeader.jsx';
import RoleDetailsGrid from '../components/profile/RoleDetailsGrid.jsx';
import ReviewsPanel from '../components/profile/ReviewsPanel.jsx';
import ReportModal from '../components/feed/ReportModal.jsx';
import PostCard from '../components/feed/PostCard.jsx';
import ServiceCard from '../components/marketplace/ServiceCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import { PostSkeleton, ProfileSkeleton, ServiceSkeleton } from '../components/ui/Skeletons.jsx';

const TABS = [
  { k: 'posts', l: 'Posts & Updates' }, { k: 'services', l: 'Services / Gigs' },
  { k: 'details', l: 'Portfolio / Work' }, { k: 'reviews', l: 'Reviews' },
];

function ProfilePosts({ userId, isSelf }) {
  const q = useFeed({ authorId: userId });
  const posts = flattenPages(q.data);
  return (
    <div className="space-y-4">
      {q.isPending && <PostSkeleton />}
      {q.isSuccess && posts.length === 0 && <EmptyState icon={Newspaper} title="No posts yet" text={isSelf ? 'Share your first update or work sample.' : 'This person has not posted yet.'} />}
      {posts.map((p) => <PostCard key={p._id} post={p} />)}
      <LoadMore hasNextPage={q.hasNextPage} isFetching={q.isFetchingNextPage} onLoad={q.fetchNextPage} />
    </div>
  );
}

function ProfileServices({ userId, isSelf }) {
  const q = useQuery({ queryKey: ['services', 'provider', userId], queryFn: () => servicesApi.list({ providerId: userId, limit: 24 }) });
  return (
    <div>
      {q.isPending && <div className="grid sm:grid-cols-2 gap-4"><ServiceSkeleton /><ServiceSkeleton /></div>}
      {q.isSuccess && q.data.items.length === 0 && <EmptyState icon={ShoppingBag} title="No services listed" text={isSelf ? 'Create a service so clients can order from you.' : 'No active services right now.'} />}
      <div className="grid sm:grid-cols-2 gap-4">{q.data?.items.map((s) => <ServiceCard key={s._id} service={s} />)}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { username } = useParams();
  const { user: me } = useAuth();
  const [sp, setSp] = useSearchParams();
  const [reporting, setReporting] = useState(false);
  const { data, isPending, isError } = useRoleProfile(username);
  const tab = sp.get('tab') || 'posts';

  if (isPending) return <ProfileSkeleton />;
  if (isError || !data) return <EmptyState icon={UserX} title="Profile not found" text="This user may not exist or the link is wrong." />;
  const { user, stats, isSelf } = data;

  return (
    <div className="space-y-4">
      <ProfileHeader user={user} stats={stats} isSelf={isSelf} onReport={() => setReporting(true)} />
      <div className="card p-1 flex gap-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Profile sections">
        {TABS.map((t) => (
          <button key={t.k} role="tab" type="button" aria-selected={tab === t.k} onClick={() => { const n = new URLSearchParams(sp); n.set('tab', t.k); setSp(n, { replace: true }); }}
            className={`flex-1 shrink-0 whitespace-nowrap min-h-[42px] px-4 rounded-xl text-sm font-semibold transition ${tab === t.k ? 'bg-primary text-white' : 'text-ink-2 hover:text-ink'}`}>{t.l}</button>
        ))}
      </div>
      {tab === 'posts' && <ProfilePosts key={user._id} userId={user._id} isSelf={isSelf} />}
      {tab === 'services' && <ProfileServices key={user._id} userId={user._id} isSelf={isSelf} />}
      {tab === 'details' && <RoleDetailsGrid user={user} />}
      {tab === 'reviews' && <ReviewsPanel user={user} isSelf={isSelf || String(me._id) === String(user._id)} />}
      {!isSelf && <ReportModal open={reporting} onClose={() => setReporting(false)} targetType="user" targetId={user._id} />}
    </div>
  );
}
