import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Profile, ProfileStats, Post, Comment, PaginatedResponse } from '../types/api';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

const isWeb = Platform.OS === 'web';

const storage = {
  async getItem(key: string): Promise<string | null> {
    if (isWeb) {
      return localStorage.getItem(key);
    }
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    if (isWeb) {
      localStorage.setItem(key, value);
      return;
    }
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      console.warn('Failed to store item:', e);
    }
  },
  async deleteItem(key: string): Promise<void> {
    if (isWeb) {
      localStorage.removeItem(key);
      return;
    }
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      console.warn('Failed to delete item:', e);
    }
  },
};

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async setAccessToken(token: string | null) {
    this.accessToken = token;
    if (token) {
      await storage.setItem('accessToken', token);
    } else {
      await storage.deleteItem('accessToken');
    }
  }

  async loadAccessToken() {
    try {
      this.accessToken = await storage.getItem('accessToken');
    } catch {
      this.accessToken = null;
    }
    return this.accessToken;
  }

  getAccessToken() {
    return this.accessToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = this.baseUrl + endpoint;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    console.log('API Request:', endpoint, 'Token:', this.accessToken ? 'yes' : 'no');

    if (this.accessToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async signIn(email: string, password: string, username: string) {
    const response = await this.request<{
      accessToken: string;
      refreshToken: string;
      tokenType: string;
      accessExpiresAt: string;
      refreshExpiresAt: string;
    }>('/auth/sign_in', {
      method: 'POST',
      body: JSON.stringify({ email, password, username }),
    });
    
    await this.setAccessToken(response.accessToken);
    return response;
  }

  async signUp(email: string, password: string, username: string) {
    return this.request<{ id: string; email: string; username: string }>(
      '/auth/sign_up',
      {
        method: 'POST',
        body: JSON.stringify({ email, password, username }),
      }
    );
  }

  async getMe() {
    return this.request<{ id: string; email: string; username: string }>(
      '/users/me'
    );
  }

  async getMyProfile() {
    return this.request<Profile>('/profiles/me');
  }

  async getProfileByUsername(username: string) {
    return this.request<Profile>(`/profiles/${username}`);
  }

  async updateProfile(data: { bio?: string; avatarUrl?: string }) {
    return this.request<Profile>('/profiles/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getMyStats() {
    return this.request<ProfileStats>('/profiles/me/stats');
  }

  async searchProfiles(query: string, limit = 20, offset = 0) {
    return this.request<PaginatedResponse<Profile>>(
      `/profiles/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`
    );
  }

  async getPosts(limit = 20, offset = 0, sort = 'new', tag?: string, author?: string) {
    let url = `/posts?limit=${limit}&offset=${offset}&sort=${sort}`;
    if (tag) url += `&tag=${encodeURIComponent(tag)}`;
    if (author) url += `&author=${encodeURIComponent(author)}`;
    return this.request<Post[]>(url);
  }

  async getPost(id: number) {
    return this.request<Post>(`/posts/${id}`);
  }

  async createPost(data: { title: string; content: string; tags?: string[] }) {
    return this.request<Post>('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePost(id: number, data: { title?: string; content?: string; tags?: string[] }) {
    return this.request<Post>(`/posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deletePost(id: number) {
    return this.request<void>(`/posts/${id}`, { method: 'DELETE' });
  }

  async likePost(id: number) {
    return this.request<{ action: string }>(`/posts/${id}/like`, { method: 'POST' });
  }

  async unlikePost(id: number) {
    return this.request<{ action: string }>(`/posts/${id}/like`, { method: 'DELETE' });
  }

  async getComments(postId: string, limit = 20, cursor?: string) {
    let url = `/comments?postId=${postId}&limit=${limit}`;
    if (cursor) url += `&cursor=${cursor}`;
    return this.request<PaginatedResponse<Comment>>(url);
  }

  async createComment(data: { postId: string; content: string; parentId?: string }) {
    return this.request<Comment>('/comments', {
      method: 'POST',
      body: JSON.stringify({
        postId: String(data.postId),
        content: data.content,
        parentCommentId: data.parentId,
      }),
    });
  }

  async updateComment(id: string, content: string) {
    return this.request<Comment>(`/comments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    });
  }

  async deleteComment(id: string) {
    return this.request<void>(`/comments/${id}`, { method: 'DELETE' });
  }

  async likeComment(id: string) {
    return this.request<{ action: string }>(`/comments/${id}/like`, { method: 'POST' });
  }

  async unlikeComment(id: string) {
    return this.request<{ action: string }>(`/comments/${id}/like`, { method: 'DELETE' });
  }

  async searchPosts(query: string, limit = 20, offset = 0) {
    return this.request<Post[]>(
      `/posts/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`
    );
  }
}

export const apiClient = new ApiClient();
