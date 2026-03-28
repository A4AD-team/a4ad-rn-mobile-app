import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

export const queryKeys = {
  me: ['me'] as const,
  myProfile: ['profile', 'me'] as const,
  profile: (username: string) => ['profile', username] as const,
  myStats: ['stats', 'me'] as const,
  posts: (params: { sort?: string; tag?: string; author?: string }) => ['posts', params] as const,
  post: (id: number) => ['post', id] as const,
  comments: (postId: string, cursor?: string) => ['comments', postId, cursor] as const,
  searchProfiles: (query: string) => ['profiles', 'search', query] as const,
  searchPosts: (query: string) => ['posts', 'search', query] as const,
};

export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password, username }: { email: string; password: string; username: string }) =>
      apiClient.signIn(email, password, username),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: ({ email, password, username }: { email: string; password: string; username: string }) =>
      apiClient.signUp(email, password, username),
  });
}

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => apiClient.getMe(),
    retry: false,
    enabled: !!apiClient.getAccessToken(),
  });
}

export function useMyProfile() {
  return useQuery({
    queryKey: queryKeys.myProfile,
    queryFn: () => apiClient.getMyProfile(),
    retry: false,
    enabled: !!apiClient.getAccessToken(),
  });
}

export function useProfile(username: string) {
  return useQuery({
    queryKey: queryKeys.profile(username),
    queryFn: () => apiClient.getProfileByUsername(username),
    enabled: !!username,
  });
}

export function useMyStats() {
  return useQuery({
    queryKey: queryKeys.myStats,
    queryFn: () => apiClient.getMyStats(),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { bio?: string; avatarUrl?: string }) =>
      apiClient.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myProfile });
    },
  });
}

export function usePosts(params?: { sort?: string; tag?: string; author?: string; limit?: number; offset?: number }) {
  return useQuery({
    queryKey: queryKeys.posts(params || {}),
    queryFn: () => apiClient.getPosts(
      params?.limit || 20,
      params?.offset || 0,
      params?.sort || 'new',
      params?.tag,
      params?.author
    ),
  });
}

export function usePost(id: number) {
  return useQuery({
    queryKey: queryKeys.post(id),
    queryFn: () => apiClient.getPost(id),
    enabled: !!id,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; content: string; tags?: string[] }) =>
      apiClient.createPost(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { title?: string; content?: string; tags?: string[] } }) =>
      apiClient.updatePost(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.post(id) });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useLikePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.likePost(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.post(id) });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useUnlikePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.unlikePost(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.post(id) });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useComments(postId: string, limit = 20) {
  return useQuery({
    queryKey: queryKeys.comments(postId),
    queryFn: () => apiClient.getComments(postId, limit),
    enabled: !!postId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { postId: string; content: string; parentId?: string }) =>
      apiClient.createComment(data),
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.post(Number(postId)) });
    },
  });
}

export function useUpdateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      apiClient.updateComment(id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useLikeComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.likeComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useUnlikeComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.unlikeComment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useSearchProfiles(query: string) {
  return useQuery({
    queryKey: queryKeys.searchProfiles(query),
    queryFn: () => apiClient.searchProfiles(query),
    enabled: query.length > 0,
  });
}

export function useSearchPosts(query: string) {
  return useQuery({
    queryKey: queryKeys.searchPosts(query),
    queryFn: () => apiClient.searchPosts(query),
    enabled: query.length > 0,
  });
}
