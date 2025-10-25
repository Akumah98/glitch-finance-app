import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/authContext';
import FinanceChart from '../../components/FinanceChart';
import { API_CONFIG } from '../../lib/apiConfig';
import { TokenStorage } from '../../lib/tokenStorage';

const { width, height } = Dimensions.get('window');

const Home = () => {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalSpending, setTotalSpending] = useState(0);
  
  // Show loading state while checking auth status
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/(auth)/sign_in');
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const handleProfilePress = () => {
    // TODO: Navigate to profile screen
    Alert.alert('Profile', 'Profile screen coming soon!');
  };

  // Fetch total income from API
  const fetchTotalIncome = async () => {
    try {
      const token = await TokenStorage.getToken();
      if (!token) return;

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/income`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        const total = data.income.reduce((sum: number, item: any) => sum + item.amount, 0);
        setTotalIncome(total);
      }
    } catch (error) {
      console.error('Error fetching total income:', error);
    }
  };

  // Fetch total spending from API
  const fetchTotalSpending = async () => {
    try {
      const token = await TokenStorage.getToken();
      if (!token) return;

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/spending`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        const total = data.spending.reduce((sum: number, item: any) => sum + item.amount, 0);
        setTotalSpending(total);
      }
    } catch (error) {
      console.error('Error fetching total spending:', error);
    }
  };

  // Load total income and spending on component mount
  useEffect(() => {
    fetchTotalIncome();
    fetchTotalSpending();
  }, []);

  // Poll for updates every 5 seconds to detect new income/spending additions
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchTotalIncome();
      fetchTotalSpending();
    }, 5000); // Check every 5 seconds

    return () => clearInterval(pollInterval);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={handleProfilePress} style={styles.profileButton}>
              <Ionicons name="person-circle-outline" size={32} color="#00ff00" />
            </TouchableOpacity>
            <Text style={styles.welcomeText}>
              Welcome back, {user?.firstName || 'there'}!
            </Text>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={24} color="#ff4444" />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>Ready to glitch the system?</Text>
        </View>

        {/* Full-screen Chart Container */}
        <View style={styles.chartContainer}>
          <FinanceChart 
            currentIncome={totalIncome} 
            currentSpending={totalSpending}
            width={width - 40}
            height={Dimensions.get('window').height * 0.5} // Reduced to 50% for better fit
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>GLITCH v1.0.0</Text>
          <Text style={styles.footerSubtext}>Built for the digital underground</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Home;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  container: {
    flex: 1,
  },
  header: {
    marginBottom: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileButton: {
    padding: 8,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00ff00',
    textAlign: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  logoutButton: {
    padding: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#a0f0a0',
    textAlign: 'center',
    opacity: 0.8,
  },
  content: {
    flex: 1,
  },
  chartContainer: {
    flex: 1,
    minHeight: Dimensions.get('window').height * 0.6, // Ensure minimum height
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  footerText: {
    fontSize: 12,
    color: '#00ff00',
    opacity: 0.6,
  },
  footerSubtext: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});