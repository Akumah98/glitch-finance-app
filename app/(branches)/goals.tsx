import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Platform, StatusBar, Alert } from 'react-native';
import { useTheme } from '../../lib/theme';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { goalsService, GoalsData } from '../../lib/goalsService';

const GoalsScreen = () => {
  const { colors } = useTheme();
  const router = useRouter();
  
  // State for income goals
  const [weeklyGoal, setWeeklyGoal] = useState('');
  const [monthlyGoal, setMonthlyGoal] = useState('');
  const [yearlyGoal, setYearlyGoal] = useState('');
  
  // State for loading and error handling
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Sample data for charts
  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [300, 500, 200, 600, 400, 700, 500],
      color: () => 'rgba(0, 200, 0, 1)',
      strokeWidth: 2,
      fill: true,
      backgroundColor: 'rgba(0, 200, 0, 0.2)',
      borderColor: 'rgba(0, 200, 0, 1)',
    }]
  };

  const monthlyData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      data: [2000, 2500, 3000, 3500],
      color: () => 'rgba(0, 180, 0, 1)',
      fill: true,
      backgroundColor: 'rgba(0, 180, 0, 0.2)',
      borderColor: 'rgba(0, 180, 0, 1)',
    }],
  };

  const yearlyData = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [{
      data: [12000, 15000, 18000, 20000],
      color: () => 'rgba(0, 160, 0, 1)',
      fill: true,
      backgroundColor: 'rgba(0, 160, 0, 0.2)',
      borderColor: 'rgba(0, 160, 0, 1)',
    }],
  };

  const chartConfig = {
    backgroundColor: colors.background,
    backgroundGradientFrom: colors.background,
    backgroundGradientTo: colors.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 200, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: colors.primary || '#00cc00',
    },
    propsForLabels: {
      fontSize: 12,
      fontWeight: '500',
    },
    fillShadowGradient: '#00cc00',
    fillShadowGradientOpacity: 0.2,
    strokeWidth: 2,
    useShadowColorFromDataset: false,
  };

  // Load existing goals when component mounts
  useEffect(() => {
    loadGoals();
  }, []);

  // Clear messages after 3 seconds
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // Load goals from database
  const loadGoals = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await goalsService.getGoals();
      
      if (response.success && response.goals) {
        setWeeklyGoal(response.goals.weeklyGoal?.toString() || '');
        setMonthlyGoal(response.goals.monthlyGoal?.toString() || '');
        setYearlyGoal(response.goals.yearlyGoal?.toString() || '');
      }
    } catch (error) {
      console.error('Failed to load goals:', error);
      // Don't show error for loading existing goals, just leave fields empty
    } finally {
      setIsLoading(false);
    }
  };

  // Save goals to database
  const handleSaveGoals = async () => {
    try {
      setIsSaving(true);
      setError(null);
      setSuccessMessage(null);

      // Validate input
      const weekly = parseFloat(weeklyGoal) || 0;
      const monthly = parseFloat(monthlyGoal) || 0;
      const yearly = parseFloat(yearlyGoal) || 0;

      if (weekly <= 0 && monthly <= 0 && yearly <= 0) {
        Alert.alert('Error', 'Please set at least one goal amount');
        return;
      }

      const goalsData: GoalsData = {
        weeklyGoal: weekly,
        monthlyGoal: monthly,
        yearlyGoal: yearly,
      };

      const response = await goalsService.saveGoals(goalsData);

      if (response.success) {
        setSuccessMessage('Goals saved successfully!');
        // Reload goals to ensure we have the latest data
        await loadGoals();
      } else {
        setError(response.message || 'Failed to save goals');
      }
    } catch (error) {
      console.error('Save goals error:', error);
      setError('Failed to save goals. Please check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Determine status bar style based on background color brightness
  const isDarkBackground = typeof colors.background === 'string' && 
    (colors.background === '#000' || colors.background === '#121212');

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar barStyle={isDarkBackground ? 'light-content' : 'dark-content'} />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Financial Goals</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Set Your Income Goals</Text>
        
        {(error || successMessage) && (
          <View style={[styles.messageContainer, error ? styles.errorContainer : styles.successContainer]}>
            <Text style={[styles.messageText, error ? styles.errorText : styles.successText]}>
              {error || successMessage}
            </Text>
          </View>
        )}
        
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Weekly Goal ($)</Text>
          <View style={[styles.inputWrapper, { borderColor: colors.border }]}>
            <Text style={[styles.currency, { color: colors.text }]}>$</Text>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={weeklyGoal}
              onChangeText={setWeeklyGoal}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Monthly Goal ($)</Text>
          <View style={[styles.inputWrapper, { borderColor: colors.border }]}>
            <Text style={[styles.currency, { color: colors.text }]}>$</Text>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={monthlyGoal}
              onChangeText={setMonthlyGoal}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>Yearly Goal ($)</Text>
          <View style={[styles.inputWrapper, { borderColor: colors.border }]}>
            <Text style={[styles.currency, { color: colors.text }]}>$</Text>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={yearlyGoal}
              onChangeText={setYearlyGoal}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: colors.primary }, isSaving && styles.disabled]}
          onPress={handleSaveGoals}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Goals'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, marginTop: 20 }]}>
        <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 15 }]}>Weekly Progress</Text>
        <LineChart
          data={weeklyData}
          width={350}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, marginTop: 20, marginBottom: 30 }]}>
        <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 15 }]}>Monthly Progress</Text>
        <BarChart
          data={monthlyData}
          width={350}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          yAxisLabel="$"
          yAxisSuffix=""
          yAxisInterval={1}
          fromZero
        />
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default GoalsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currency: {
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold',
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  saveButton: {
    marginTop: 10,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  messageContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderColor: '#ff0000',
    borderWidth: 1,
  },
  successContainer: {
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
    borderColor: '#00ff00',
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14,
    textAlign: 'center',
  },
  errorText: {
    color: '#ff0000',
  },
  successText: {
    color: '#00ff00',
  },
  disabled: {
    opacity: 0.6,
  },
});