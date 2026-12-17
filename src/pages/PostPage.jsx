import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileX } from 'lucide-react';
import { postsApi } from '../api/postsApi.js';
import PostCard from '../components/feed/PostCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { PostSkeleton } from '../components/ui/Skeletons.jsx';

export default function PostPage() {
  const { id } = useParams();
  const { data, isPending, isError } = useQuery({ queryKey: ['post', id], queryFn: () => postsApi.get(id) });
  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} />Back to feed</Link>
      {isPending && <PostSkeleton />}
      {isError && <EmptyState icon={FileX} title="Post not found" text="It may have been deleted." />}
      {data && <PostCard post={data.post} defaultOpenComments />}
    </div>
  );
}
