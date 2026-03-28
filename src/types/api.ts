export interface User {
  id: string;
  email: string;
  username: string;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  accessExpiresAt: string;
  refreshExpiresAt: string;
}

export interface SignInRequest {
  username: string;
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  username: string;
}

export interface Profile {
  id: string;
  userId: string;
  username: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
  reputation: number;
  postCount: number;
  commentCount: number;
  createdAt: string;
}

export interface ProfileStats {
  postCount: number;
  commentCount: number;
  likesReceived: number;
  reputation: number;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  authorId: number;
  authorUsername: string;
  authorAvatar?: string;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  views: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  tags?: string[];
}

export interface Comment {
  commentId: string;
  postId: string;
  authorId: string;
  authorUsername?: string;
  authorAvatar?: string;
  parentCommentId?: string;
  content: string;
  likesCount: number;
  isLiked: boolean;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
  replies?: Comment[];
}

export interface CreateCommentRequest {
  postId: string;
  content: string;
  parentCommentId?: string;
}

export interface PaginatedResponse<T> {
  items?: T[];
  results?: T[];
  totalCount?: number;
  count?: number;
  limit?: number;
  offset?: number;
}

export interface ApiError {
  error: string;
  message?: string;
}
