import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { postsApi } from '../api/postsApi.js';
import { errMsg } from '../api/axiosClient.js';

export const flattenPages = (data) => data?.pages.flatMap((p) => p.items) || [];

export function useFeed(filters) {
  return useInfiniteQuery({
    queryKey: ['feed', filters],
    queryFn: ({ pageParam }) => postsApi.list({ ...filters, page: pageParam, limit: 8 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

export function useSavedPosts() {
  return useInfiniteQuery({
    queryKey: ['saved'],
    queryFn: ({ pageParam }) => postsApi.saved({ page: pageParam, limit: 8 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

/** Applies `fn` to a post in every cached feed / saved list / single-post view. */
export function patchPostCaches(qc, id, fn) {
  const patchInfinite = (old) => old && {
    ...old,
    pages: old.pages.map((p) => ({ ...p, items: p.items.map((x) => (x._id === id ? fn(x) : x)) })),
  };
  qc.setQueriesData({ queryKey: ['feed'] }, patchInfinite);
  qc.setQueriesData({ queryKey: ['saved'] }, patchInfinite);
  qc.setQueriesData({ queryKey: ['post', id] }, (old) => old && { ...old, post: fn(old.post) });
}

export function useTogglePostLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => postsApi.like(id),
    onMutate: async (id) => {
      patchPostCaches(qc, id, (p) => ({ ...p, liked: !p.liked, likesCount: p.likesCount + (p.liked ? -1 : 1) }));
    },
    onSuccess: (res, id) => patchPostCaches(qc, id, (p) => ({ ...p, liked: res.liked, likesCount: res.likesCount })),
    onError: (e) => {
      toast.error(errMsg(e));
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['post'] });
    },
  });
}

export function useTogglePostSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => postsApi.bookmark(id),
    onMutate: (id) => patchPostCaches(qc, id, (p) => ({ ...p, saved: !p.saved })),
    onSuccess: (res, id) => {
      patchPostCaches(qc, id, (p) => ({ ...p, saved: res.saved, bookmarksCount: res.bookmarksCount }));
      qc.invalidateQueries({ queryKey: ['saved'] });
      toast.success(res.saved ? 'Saved to your bookmarks' : 'Removed from saved');
    },
    onError: (e) => { toast.error(errMsg(e)); qc.invalidateQueries({ queryKey: ['feed'] }); },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => postsApi.remove(id),
    onSuccess: () => {
      toast.success('Post deleted');
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['saved'] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}
