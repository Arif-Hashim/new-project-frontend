import { Newspaper } from 'lucide-react';
import useQueryFilters from '../hooks/useQueryFilters.js';
import { flattenPages, useFeed } from '../hooks/useFeed.js';
import { useUI } from '../context/UIContext.jsx';
import PostCard from '../components/feed/PostCard.jsx';
import PostComposerCard from '../components/feed/PostComposerCard.jsx';
import FilterBar from '../components/feed/FilterBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import { PostSkeleton } from '../components/ui/Skeletons.jsx';

export default function FeedPage() {
  const [filters, setFilter] = useQueryFilters(['tab', 'category', 'educationLevel', 'city', 'postType']);
  const { openComposer } = useUI();
  const q = useFeed(filters);
  const posts = flattenPages(q.data);

  return (
    <div className="space-y-4">
      <PostComposerCard />
      <FilterBar filters={filters} setFilter={setFilter} />
      {q.isPending && [0, 1, 2].map((i) => <PostSkeleton key={i} />)}
      {q.isError && (
        <EmptyState icon={Newspaper} title="Couldn't load the feed" text="Check your connection and try again." action={<button className="btn-primary" onClick={() => q.refetch()}>Retry</button>} />
      )}
      {q.isSuccess && posts.length === 0 && (
        <EmptyState icon={Newspaper} title="Nothing here yet" text="No posts match these filters. Be the first to share something." action={<button className="btn-primary" onClick={() => openComposer('update')}>Create a post</button>} />
      )}
      {posts.map((p) => <PostCard key={p._id} post={p} />)}
      <LoadMore hasNextPage={q.hasNextPage} isFetching={q.isFetchingNextPage} onLoad={q.fetchNextPage} />
    </div>
  );
}
