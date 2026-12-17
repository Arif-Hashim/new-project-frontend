import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { flattenPages, useSavedPosts } from '../hooks/useFeed.js';
import PostCard from '../components/feed/PostCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { PostSkeleton } from '../components/ui/Skeletons.jsx';

export default function SavedPage() {
  const q = useSavedPosts();
  const posts = flattenPages(q.data);
  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <PageHeader title="Saved posts" subtitle="Posts you bookmarked to come back to." />
      {q.isPending && [0, 1].map((i) => <PostSkeleton key={i} />)}
      {q.isSuccess && posts.length === 0 && <EmptyState icon={Bookmark} title="Nothing saved yet" text="Tap Save on any post to keep it here." action={<Link to="/" className="btn-primary">Browse feed</Link>} />}
      {posts.map((p) => <PostCard key={p._id} post={p} />)}
      <LoadMore hasNextPage={q.hasNextPage} isFetching={q.isFetchingNextPage} onLoad={q.fetchNextPage} />
    </div>
  );
}
