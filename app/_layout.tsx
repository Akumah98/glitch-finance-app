import { Stack, useRouter, useSegments, Redirect } from 'expo-router';
import { useEffect, useState, useCallback } from 'react';
import { View } from 'react-native';
import SplashScreen from './components/splashScreen';
import { AuthProvider, useAuth } from '../lib/authContext';

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isLoading } = useAuth();

  // Handle splash screen completion
  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Handle authentication-based navigation
  useEffect(() => {
    if (showSplash || isLoading) return;

    if (isAuthenticated) {
      // User is authenticated, redirect to main app
      if (segments[0] === '(auth)') {
        router.replace('/(main)/home');
      }
    } else {
      // User is not authenticated, redirect to auth screens
      if (segments[0] !== '(auth)') {
        router.replace('/(auth)/sign_in');
      }
    }
  }, [isAuthenticated, segments, router, showSplash, isLoading]);

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onAnimationComplete={handleSplashComplete} />;
  }

  // Show loading while checking authentication
  if (isLoading) {
    return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
  }

  // Handle initial redirect when on the root route
  const currentRoute = segments[0];
  if (!currentRoute) {
    return <Redirect href={isAuthenticated ? '/(main)/home' : '/(auth)/sign_in'} />;
  }

  // Then show the app content
  return (
    <Stack
      screenOptions={{
        headerShown: false
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
