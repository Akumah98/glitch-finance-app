import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import StatefulButton from '../components/StatefulButton';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/authContext';

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const { signIn, isLoading, error, clearError, isAuthenticated } = useAuth();
  const router = useRouter();

  // Auto-hide error message after 3 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (): Promise<void> => {
    try {
      console.log('=== Login Attempt ===');
      console.log('Form data:', { 
        email: formData.email, 
        password: formData.password ? '***' : 'empty' 
      });
      
      // Clear any previous errors
      clearError();

      // Basic validation
      if (!formData.email || !formData.password) {
        const errorMsg = !formData.email ? 'Email is required' : 'Password is required';
        console.error('Validation error:', errorMsg);
        Alert.alert('Error', 'Please fill in all fields');
        throw new Error(errorMsg);
      }

      console.log('Calling signIn with:', { email: formData.email });
      
      // Handle authentication
      await signIn(formData.email, formData.password);
      
      console.log('Login successful, navigation should follow...');
      return; // Explicit return for void

    } catch (error: unknown) {
      console.error('=== Login Error Details ===');
      
      // Type guard to check if error is an instance of Error
      if (error instanceof Error) {
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        
        // Type guard for Axios-like error response
        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { status?: number; data?: any } };
          console.error('Response status:', axiosError.response?.status);
          console.error('Response data:', axiosError.response?.data);
          
          const errorMessage = axiosError.response?.data?.message || error.message || 'Login failed. Please try again.';
          if (error.message !== 'Validation failed') {
            Alert.alert('Login Error', errorMessage);
          }
        } else {
          // For non-Axios errors
          const errorMessage = error.message || 'Login failed. Please try again.';
          if (error.message !== 'Validation failed') {
            Alert.alert('Login Error', errorMessage);
          }
        }
      } else {
        // For completely unknown error types
        console.error('Unknown error type:', error);
        Alert.alert('Login Error', 'An unknown error occurred during login.');
      }
    }
  };

  const handleForgotPassword = () => {
    // Implement forgot password flow
    Alert.alert('Forgot Password', 'Password reset functionality will be implemented here.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor="#666"
                  value={formData.email}
                  onChangeText={(text) => handleInputChange('email', text)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <View style={styles.passwordHeader}>
                <Text style={styles.label}>Password</Text>
                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={styles.forgotPassword}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#666"
                  value={formData.password}
                  onChangeText={(text) => handleInputChange('password', text)}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  onPress={togglePasswordVisibility}
                  style={styles.eyeIcon}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <StatefulButton 
              onPress={handleSubmit}
              style={styles.button}
              textStyle={styles.buttonText}
              loadingText="Signing In..."
              successText="Welcome Back!"
              disabled={!formData.email || !formData.password}
            >
              Sign In
            </StatefulButton>
          </View>
          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign_up')}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignIn;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#00ff00',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 255, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0f0a0',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderColor: '#ff0000',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    color: '#ff0000',
    textAlign: 'center',
    fontSize: 14,
  },
  form: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  passwordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#a0f0a0',
    letterSpacing: 0.5,
  },
  forgotPassword: {
    fontSize: 13,
    color: '#00ff00',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 0, 0.3)',
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    padding: 15,
    fontSize: 16,
    color: '#fff',
  },
  icon: {
    padding: 15,
    color: 'rgba(0, 255, 0, 0.7)',
  },
  eyeIcon: {
    padding: 15,
    color: 'rgba(0, 255, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: '100%',
    marginTop: 24,
  },
  buttonText: {
    color: '#111',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  signupContainer: {
    flexDirection: 'row',
    marginTop: 25,
  },
  signupText: {
    color: '#a0f0a0',
    fontSize: 14,
  },
  signupLink: {
    color: '#00ff00',
    fontWeight: 'bold',
    marginLeft: 5,
    textDecorationLine: 'underline',
  },
});