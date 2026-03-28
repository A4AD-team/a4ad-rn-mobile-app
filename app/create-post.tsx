import { useState, useMemo } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useCreatePost } from '@/api/hooks';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function CreatePostScreen() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const themedStyles = useMemo(() => getStyles(colors), [colorScheme]);

  const createPost = useCreatePost();

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!content.trim()) {
      setError('Content is required');
      return;
    }

    setError('');
    const tagList = tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      await createPost.mutateAsync({
        title: title.trim(),
        content: content.trim(),
        tags: tagList,
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={themedStyles.container}
    >
      <ThemedView style={themedStyles.content}>
        <View style={themedStyles.inputContainer}>
          <ThemedText type="defaultSemiBold">Title</ThemedText>
          <TextInput
            style={themedStyles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter post title"
            placeholderTextColor="#999"
          />
        </View>

        <View style={themedStyles.inputContainer}>
          <ThemedText type="defaultSemiBold">Content</ThemedText>
          <TextInput
            style={[themedStyles.input, themedStyles.contentInput]}
            value={content}
            onChangeText={setContent}
            placeholder="Write your post content..."
            placeholderTextColor="#999"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={themedStyles.inputContainer}>
          <ThemedText type="defaultSemiBold">Tags (comma separated)</ThemedText>
          <TextInput
            style={themedStyles.input}
            value={tags}
            onChangeText={setTags}
            placeholder="tag1, tag2, tag3"
            placeholderTextColor="#999"
          />
        </View>

        {error ? (
          <View style={themedStyles.errorContainer}>
            <ThemedText style={themedStyles.errorText}>{error}</ThemedText>
          </View>
        ) : null}

        <TouchableOpacity
          style={[themedStyles.button, createPost.isPending && themedStyles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={createPost.isPending}
        >
          {createPost.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={themedStyles.buttonText}>Create Post</ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors: typeof Colors.light) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  inputContainer: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.tabIconDefault,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.tabIconDefault + '22',
  },
  contentInput: {
    minHeight: 200,
  },
  errorContainer: {
    padding: 12,
    backgroundColor: '#fee',
    borderRadius: 8,
  },
  errorText: {
    color: '#c00',
  },
  button: {
    backgroundColor: colors.tint,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
