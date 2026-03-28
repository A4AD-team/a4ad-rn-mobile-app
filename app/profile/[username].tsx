import { View, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useProfile, usePosts, useMyProfile } from '@/api/hooks';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMemo } from 'react';
import type { Post } from '@/types/api';

export default function ProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const { data: myProfile } = useMyProfile();
  const isMe = currentUser?.username === username || myProfile?.username === username;
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const themedStyles = useMemo(() => getStyles(colors), [colorScheme]);

  const { data: profile, isLoading: profileLoading } = useProfile(username || '');
  const { data: posts } = usePosts({ author: username, limit: 10 });

  if (profileLoading) {
    return (
      <ThemedView style={themedStyles.loadingContainer}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!profile) {
    return (
      <ThemedView style={themedStyles.loadingContainer}>
        <ThemedText>Profile not found</ThemedText>
      </ThemedView>
    );
  }

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={themedStyles.postCard}
      onPress={() => router.push(`/post/${item.id}`)}
    >
      <ThemedText type="defaultSemiBold" style={themedStyles.postTitle}>{item.title}</ThemedText>
      <ThemedText numberOfLines={2} style={themedStyles.postContent}>{item.content}</ThemedText>
      <View style={themedStyles.postStats}>
        <ThemedText>❤️ {item.likesCount}</ThemedText>
        <ThemedText>💬 {item.commentsCount}</ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={themedStyles.container}>
      <View style={themedStyles.header}>
        <View style={themedStyles.avatarContainer}>
          {profile.avatarUrl ? (
            <View style={themedStyles.avatar}>
              <ThemedText style={themedStyles.avatarText}>
                {profile.username.charAt(0).toUpperCase()}
              </ThemedText>
            </View>
          ) : (
            <View style={themedStyles.avatar}>
              <ThemedText style={themedStyles.avatarText}>
                {profile.username.charAt(0).toUpperCase()}
              </ThemedText>
            </View>
          )}
        </View>
        <ThemedText type="title">{profile.username}</ThemedText>
        {profile.bio && (
          <ThemedText style={themedStyles.bio}>{profile.bio}</ThemedText>
        )}
        
        <View style={themedStyles.stats}>
          <View style={themedStyles.stat}>
            <ThemedText type="title">{profile.postCount}</ThemedText>
            <ThemedText>Posts</ThemedText>
          </View>
          <View style={themedStyles.stat}>
            <ThemedText type="title">{profile.commentCount}</ThemedText>
            <ThemedText>Comments</ThemedText>
          </View>
          <View style={themedStyles.stat}>
            <ThemedText type="title">{profile.reputation}</ThemedText>
            <ThemedText>Reputation</ThemedText>
          </View>
        </View>

        {isMe && (
          <TouchableOpacity
            style={themedStyles.editButton}
            onPress={() => router.push('/profile/edit')}
          >
            <ThemedText style={themedStyles.editButtonText}>Edit Profile</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <View style={themedStyles.postsSection}>
        <ThemedText type="title" style={themedStyles.sectionTitle}>Posts</ThemedText>
        {posts?.length === 0 ? (
          <ThemedText style={themedStyles.noPosts}>No posts yet</ThemedText>
        ) : (
          posts?.map((post) => (
            <View key={post.id}>{renderPost({ item: post })}</View>
          ))
        )}
      </View>
    </ScrollView>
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
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.tabIconDefault + '22',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.tint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
  },
  bio: {
    marginTop: 8,
    textAlign: 'center',
    color: colors.tabIconDefault,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
    width: '100%',
  },
  stat: {
    alignItems: 'center',
  },
  editButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.tint,
    borderRadius: 8,
  },
  editButtonText: {
    color: colors.tint,
  },
  postsSection: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  noPosts: {
    textAlign: 'center',
    color: colors.tabIconDefault,
    padding: 24,
  },
  postCard: {
    backgroundColor: colors.tabIconDefault + '22',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  postTitle: {
    marginBottom: 8,
  },
  postContent: {
    color: colors.tabIconDefault,
    marginBottom: 8,
  },
  postStats: {
    flexDirection: 'row',
    gap: 16,
  },
});
