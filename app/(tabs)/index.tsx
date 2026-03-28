import { useState, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { usePosts, useLikePost, useUnlikePost } from '@/api/hooks';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Post } from '@/types/api';

const SORT_OPTIONS = [
  { key: 'new', label: 'New' },
  { key: 'hot', label: 'Hot' },
  { key: 'top', label: 'Top' },
];

export default function HomeScreen() {
  const [sort, setSort] = useState('new');
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { isAuthenticated } = useAuth();
  const { data: posts, isLoading, refetch } = usePosts({ sort });
  const themedStyles = useMemo(() => getStyles(colors), [colorScheme]);
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLike = async (post: Post) => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    try {
      if (post.isLiked) {
        await unlikePost.mutateAsync(post.id);
      } else {
        await likePost.mutateAsync(post.id);
      }
    } catch (e: any) {
      if (e.message === 'already liked') {
        await unlikePost.mutateAsync(post.id);
      } else if (e.message === 'not liked') {
        await likePost.mutateAsync(post.id);
      } else {
        throw e;
      }
    }
    refetch();
  };

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={themedStyles.postCard}
      onPress={() => router.push(`/post/${item.id}`)}
    >
      <View style={themedStyles.postHeader}>
        <TouchableOpacity onPress={() => router.push(`/profile/${item.authorUsername}`)}>
          <ThemedText type="defaultSemiBold">{item.authorUsername}</ThemedText>
        </TouchableOpacity>
        <ThemedText style={themedStyles.postDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </ThemedText>
      </View>

      <ThemedText type="title" style={themedStyles.postTitle}>{item.title}</ThemedText>
      <ThemedText numberOfLines={3} style={themedStyles.postContent}>{item.content}</ThemedText>

      {item.tags.length > 0 && (
        <View style={themedStyles.tags}>
          {item.tags.map((tag) => (
            <View key={tag} style={themedStyles.tag}>
              <ThemedText style={themedStyles.tagText}>#{tag}</ThemedText>
            </View>
          ))}
        </View>
      )}

      <View style={themedStyles.postStats}>
        <TouchableOpacity
          style={themedStyles.statButton}
          onPress={() => handleLike(item)}
        >
          <ThemedText style={item.isLiked ? themedStyles.liked : undefined}>
            {item.isLiked ? '❤️' : '🤍'} {item.likesCount}
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={themedStyles.statButton}
          onPress={() => router.push(`/post/${item.id}`)}
        >
          <ThemedText>💬 {item.commentsCount}</ThemedText>
        </TouchableOpacity>
        <ThemedText style={themedStyles.viewsText}>👁 {item.views}</ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={themedStyles.container}>
      <View style={themedStyles.sortTabs}>
        {SORT_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[themedStyles.sortTab, sort === option.key && themedStyles.sortTabActive]}
            onPress={() => setSort(option.key)}
          >
            <ThemedText
              type={sort === option.key ? 'defaultSemiBold' : 'default'}
              style={sort === option.key ? themedStyles.sortTabTextActive : undefined}
            >
              {option.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={posts || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPost}
        contentContainerStyle={themedStyles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={themedStyles.emptyContainer}>
              <ThemedText>Loading...</ThemedText>
            </View>
          ) : (
            <View style={themedStyles.emptyContainer}>
              <ThemedText>No posts yet</ThemedText>
            </View>
          )
        }
      />

      {isAuthenticated && (
        <TouchableOpacity
          style={[themedStyles.fab, { bottom: 16 + insets.bottom }]}
          onPress={() => router.push('/create-post')}
        >
          <ThemedText style={themedStyles.fabText}>+</ThemedText>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const getStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
  },
  sortTabs: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  sortTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.tabIconDefault + '33',
  },
  sortTabActive: {
    backgroundColor: colors.tint,
  },
  sortTabTextActive: {
    color: '#fff',
  },
  list: {
    padding: 12,
    gap: 12,
  },
  postCard: {
    backgroundColor: colors.tabIconDefault + '22',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  postDate: {
    fontSize: 12,
    color: colors.tabIconDefault,
  },
  postTitle: {
    marginBottom: 8,
    color: colors.text,
  },
  postContent: {
    color: colors.tabIconDefault,
    marginBottom: 12,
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
  },
  statButton: {
    padding: 4,
  },
  viewsText: {
    color: colors.tabIconDefault,
  },
  liked: {
    color: '#ff4757',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.tint,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
  },
});
