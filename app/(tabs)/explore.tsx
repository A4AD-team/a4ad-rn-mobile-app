import { useState, useMemo } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSearchProfiles, useSearchPosts } from '@/api/hooks';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Profile, Post } from '@/types/api';

export default function ExploreScreen() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'profiles' | 'posts'>('all');
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const themedStyles = useMemo(() => getStyles(colors), [colorScheme]);

  const { data: profilesData, isLoading: profilesLoading } = useSearchProfiles(query);
  const { data: postsData, isLoading: postsLoading } = useSearchPosts(query);

  const isLoading = profilesLoading || postsLoading;

  const renderProfile = ({ item }: { item: Profile }) => (
    <TouchableOpacity
      style={themedStyles.resultCard}
      onPress={() => router.push(`/profile/${item.username}`)}
    >
      <View style={themedStyles.avatar}>
        <ThemedText style={themedStyles.avatarText}>
          {item.username.charAt(0).toUpperCase()}
        </ThemedText>
      </View>
      <View style={themedStyles.resultInfo}>
        <ThemedText type="defaultSemiBold">{item.username}</ThemedText>
        <ThemedText style={themedStyles.resultMeta}>{item.postCount} posts</ThemedText>
      </View>
    </TouchableOpacity>
  );

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={themedStyles.resultCard}
      onPress={() => router.push(`/post/${item.id}`)}
    >
      <View style={themedStyles.resultInfo}>
        <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
        <ThemedText numberOfLines={1} style={themedStyles.resultMeta}>
          by {item.authorUsername}
        </ThemedText>
        <ThemedText numberOfLines={2} style={themedStyles.resultContent}>
          {item.content}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <ThemedView style={themedStyles.container}>
      <View style={themedStyles.searchContainer}>
        <TextInput
          style={themedStyles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search profiles and posts..."
          placeholderTextColor="#999"
        />
      </View>

      {query.length > 0 && (
        <View style={themedStyles.tabs}>
          <TouchableOpacity
            style={[themedStyles.tab, activeTab === 'all' && themedStyles.tabActive]}
            onPress={() => setActiveTab('all')}
          >
            <ThemedText style={activeTab === 'all' ? themedStyles.tabTextActive : undefined}>
              All
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[themedStyles.tab, activeTab === 'profiles' && themedStyles.tabActive]}
            onPress={() => setActiveTab('profiles')}
          >
            <ThemedText style={activeTab === 'profiles' ? themedStyles.tabTextActive : undefined}>
              Profiles
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[themedStyles.tab, activeTab === 'posts' && themedStyles.tabActive]}
            onPress={() => setActiveTab('posts')}
          >
            <ThemedText style={activeTab === 'posts' ? themedStyles.tabTextActive : undefined}>
              Posts
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {isLoading ? (
        <View style={themedStyles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : query.length === 0 ? (
        <View style={themedStyles.emptyContainer}>
          <ThemedText type="title">Explore</ThemedText>
          <ThemedText style={themedStyles.emptyText}>
            Search for users and posts
          </ThemedText>
        </View>
      ) : (
        <>
          {(activeTab === 'all' || activeTab === 'profiles') && profilesData?.results && (
            <FlatList
              data={activeTab === 'profiles' ? profilesData.results : profilesData.results.slice(0, 5)}
              keyExtractor={(item) => item.id}
              renderItem={renderProfile}
              contentContainerStyle={themedStyles.list}
              ListHeaderComponent={
                (activeTab === 'all' && profilesData?.results.length) ? (
                  <ThemedText type="defaultSemiBold" style={themedStyles.sectionHeader}>
                    Profiles
                  </ThemedText>
                ) : null
              }
            />
          )}
          
          {(activeTab === 'all' || activeTab === 'posts') && postsData && (
            <FlatList
              data={activeTab === 'posts' ? postsData : postsData.slice(0, 5)}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderPost}
              contentContainerStyle={themedStyles.list}
              ListHeaderComponent={
                activeTab === 'all' && postsData?.length ? (
                  <ThemedText type="defaultSemiBold" style={themedStyles.sectionHeader}>
                    Posts
                  </ThemedText>
                ) : null
              }
            />
          )}
        </>
      )}
    </ThemedView>
  );
}

const getStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: colors.tabIconDefault,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.tabIconDefault + '22',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.tabIconDefault + '33',
  },
  tabActive: {
    backgroundColor: colors.tint,
  },
  tabTextActive: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    opacity: 0.6,
  },
  list: {
    padding: 12,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.tabIconDefault + '22',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.tint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  resultInfo: {
    flex: 1,
  },
  resultMeta: {
    fontSize: 12,
    opacity: 0.6,
  },
  resultContent: {
    marginTop: 4,
    fontSize: 14,
    opacity: 0.8,
  },
});
