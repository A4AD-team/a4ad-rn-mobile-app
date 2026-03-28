import { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router, useNavigation } from 'expo-router';
import { usePost, useLikePost, useUnlikePost, useComments, useCreateComment, useLikeComment, useUnlikeComment } from '@/api/hooks';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Comment } from '@/types/api';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  useEffect(() => {
    if (post?.title) {
      navigation.setOptions({ title: post.title });
    }
  }, [post?.title, navigation]);

  const postId = Number(id);
  const { data: post, isLoading: postLoading, refetch: refetchPost } = usePost(postId);
  const { isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');
  const insets = useSafeAreaInsets();
  const themedStyles = useMemo(() => getStyles(colors), [colorScheme]);

  const { data: commentsData, isLoading: commentsLoading, refetch } = useComments(id);
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();
  const createComment = useCreateComment();
  const likeComment = useLikeComment();
  const unlikeComment = useUnlikeComment();

  const handleLike = async () => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    if (!post) return;
    if (post.isLiked) {
      await unlikePost.mutateAsync(postId);
    } else {
      await likePost.mutateAsync(postId);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim() || !isAuthenticated) return;
    await createComment.mutateAsync({
      postId: id,
      content: commentText.trim(),
    });
    setCommentText('');
    refetch();
    refetchPost();
  };

  if (postLoading) {
    return (
      <ThemedView style={themedStyles.loadingContainer}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!post) {
    return (
      <ThemedView style={themedStyles.loadingContainer}>
        <ThemedText>Post not found</ThemedText>
      </ThemedView>
    );
  }

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={themedStyles.commentCard}>
      <View style={themedStyles.commentHeader}>
        <TouchableOpacity onPress={() => item.authorUsername && router.push(`/profile/${item.authorUsername}`)}>
          <ThemedText type="defaultSemiBold">{item.authorUsername || 'User'}</ThemedText>
        </TouchableOpacity>
        <ThemedText style={themedStyles.commentDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </ThemedText>
      </View>
      <ThemedText>{item.content}</ThemedText>
      <View style={themedStyles.commentStats}>
        <TouchableOpacity
          onPress={async () => {
            if (!isAuthenticated) return;
            const commentId = item.commentId;
            if (item.isLiked) {
              await unlikeComment.mutateAsync(commentId);
            } else {
              await likeComment.mutateAsync(commentId);
            }
            refetch();
          }}
        >
          <ThemedText>{item.isLiked ? '❤️' : '🤍'} {item.likesCount}</ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={themedStyles.container}
      keyboardVerticalOffset={100}
    >
      <ScrollView 
        style={themedStyles.scrollView} 
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={themedStyles.postCard}>
          <TouchableOpacity onPress={() => router.push(`/profile/${post.authorUsername}`)}>
            <ThemedText type="defaultSemiBold">{post.authorUsername}</ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" style={themedStyles.postTitle}>{post.title}</ThemedText>
          <ThemedText style={themedStyles.postContent}>{post.content}</ThemedText>

          {post.tags.length > 0 && (
            <View style={themedStyles.tags}>
              {post.tags.map((tag) => (
                <View key={tag} style={themedStyles.tag}>
                  <ThemedText style={themedStyles.tagText}>#{tag}</ThemedText>
                </View>
              ))}
            </View>
          )}

          <View style={themedStyles.postStats}>
            <TouchableOpacity style={themedStyles.statButton} onPress={handleLike}>
              <ThemedText style={post.isLiked ? themedStyles.liked : ''}>
                {post.isLiked ? '❤️' : '🤍'} {post.likesCount}
              </ThemedText>
            </TouchableOpacity>
            <ThemedText>💬 {post.commentsCount}</ThemedText>
            <ThemedText>👁 {post.views}</ThemedText>
          </View>
        </View>

        <View style={themedStyles.commentsSection}>
          <ThemedText type="title" style={themedStyles.commentsTitle}>Comments</ThemedText>
          
          {commentsLoading ? (
            <ActivityIndicator />
          ) : !commentsData?.items || commentsData.items.length === 0 ? (
            <ThemedText style={themedStyles.noComments}>No comments yet. Be the first!</ThemedText>
          ) : (
            commentsData.items.map((comment) => (
              <View key={comment.commentId}>{renderComment({ item: comment })}</View>
            ))
          )}
        </View>
      </ScrollView>

      {isAuthenticated && (
        <View style={[themedStyles.commentInput, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
          <TextInput
            style={themedStyles.input}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Write a comment..."
            placeholderTextColor="#999"
            multiline
          />
          <TouchableOpacity
            style={[themedStyles.sendButton, (!commentText.trim() || createComment.isPending) && themedStyles.sendButtonDisabled]}
            onPress={handleComment}
            disabled={!commentText.trim() || createComment.isPending}
          >
            {createComment.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <ThemedText style={themedStyles.sendButtonText}>Send</ThemedText>
            )}
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  postCard: {
    backgroundColor: colors.tabIconDefault + '22',
    padding: 16,
    margin: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  postTitle: {
    marginVertical: 12,
    color: colors.text,
  },
  postContent: {
    lineHeight: 22,
    marginBottom: 12,
    color: colors.tabIconDefault,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: colors.tabIconDefault + '33',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: colors.tabIconDefault,
  },
  postStats: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.tabIconDefault + '33',
  },
  statButton: {
    padding: 4,
  },
  liked: {
    color: '#ff4757',
  },
  commentsSection: {
    padding: 12,
  },
  commentsTitle: {
    marginBottom: 16,
  },
  noComments: {
    textAlign: 'center',
    color: colors.tabIconDefault,
    padding: 24,
  },
  commentCard: {
    backgroundColor: colors.tabIconDefault + '22',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentDate: {
    fontSize: 12,
    color: colors.tabIconDefault,
  },
  commentStats: {
    marginTop: 8,
  },
  commentInput: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    backgroundColor: colors.tabIconDefault + '22',
    borderTopWidth: 1,
    borderTopColor: colors.tabIconDefault + '33',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.tabIconDefault,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    color: colors.text,
    backgroundColor: colors.tabIconDefault + '22',
  },
  sendButton: {
    backgroundColor: colors.tint,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
