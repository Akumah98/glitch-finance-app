import { Redirect } from 'expo-router';
import { useAuth } from '../lib/authContext';

export default function Index() {
  const { isAuthenticated } = useAuth();
  
  // This will be immediately redirected by the _layout.tsx
  // This is just a fallback
  return <Redirect href={isAuthenticated ? '/(main)/home' : '/(auth)/sign_in'} />;
}
