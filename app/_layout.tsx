import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack screenOptions={{ 
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(auth)" />
<Stack.Screen 
                name="post/[id]" 
                options={{ 
                  headerShown: true,
                  headerBackTitle: 'Back',
                  headerTintColor: colors.tint,
                  headerStyle: { backgroundColor: colors.background },
                  headerTitleStyle: { color: colors.text },
                  headerShadowVisible: false,
                }} 
              />
              <Stack.Screen 
                name="profile/[username]" 
                options={{ 
                  headerShown: true,
                  title: 'Profile',
                  headerBackTitle: 'Back',
                  headerTintColor: colors.tint,
                  headerStyle: { backgroundColor: colors.background },
                  headerTitleStyle: { color: colors.text },
                  headerShadowVisible: false,
                }} 
              />
              <Stack.Screen name="create-post" options={{ presentation: 'modal', title: 'Create Post' }} />
              <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            </Stack>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          </ThemeProvider>
        </AuthProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
