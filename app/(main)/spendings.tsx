import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useTheme } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Popup from '../components/Modal';
import { API_CONFIG } from '../../lib/apiConfig';
import { TokenStorage } from '../../lib/tokenStorage';
import { useRouter } from 'expo-router';

type Category = {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  amount: number;
  color: string;
};

type Transaction = {
  id: string;
  category: string;
  description: string;
  amount: number;
  type: 'expense' | 'income';
  date: string;
  importance?: string;
};

export default function SpendingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [importance, setImportance] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API functions
  const fetchCategories = async () => {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCategories(data.categories);
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      Alert.alert('Error', 'Failed to load categories');
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.RECENT_TRANSACTIONS}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRecentTransactions(data.transactions);
        }
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const getAuthToken = async () => {
    const token = await TokenStorage.getToken();
    if (!token) {
      throw new Error('No authentication token found. Please log in again.');
    }
    return token;
  };

  const saveSpending = async (spendingData: {
    categoryName: string;
    amount: string;
    description: string;
    importance: string;
  }) => {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SPENDING}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(spendingData),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Update the category amount in local state
          setCategories(prevCategories =>
            prevCategories.map(cat =>
              cat.name === spendingData.categoryName
                ? { ...cat, amount: data.updatedCategory.amount }
                : cat
            )
          );
          return data;
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save spending');
      }
    } catch (error) {
      console.error('Error saving spending:', error);
      throw error;
    }
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchCategories(), fetchRecentTransactions()]);
      setIsLoading(false);
    };

    loadData();
  }, []);

  const navigateToHistory = () => {
    router.push('/(main)/history');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getTotalSpent = () => {
    return categories.reduce((total, category) => total + category.amount, 0);
  };

  const handleAddToCategory = (category: Category) => {
    setSelectedCategory(category);
    setAmount('');
    setDescription('');
    setImportance('');
    setIsPopupVisible(true);
  };

  const handleClosePopup = () => {
    setIsPopupVisible(false);
    setSelectedCategory(null);
    setAmount('');
    setDescription('');
    setImportance('');
  };

  const handleSaveSpending = async () => {
    if (selectedCategory && amount.trim() && description.trim() && importance.trim()) {
      setIsSubmitting(true);
      try {
        await saveSpending({
          categoryName: selectedCategory.name,
          amount,
          description,
          importance,
        });

        // Refresh all data to ensure everything is up-to-date
        await Promise.all([fetchCategories(), fetchRecentTransactions()]);

        Alert.alert('Success', 'Spending record added successfully!');
        handleClosePopup();
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Failed to save spending');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isFormValid = amount.trim() !== '' && description.trim() !== '' && importance.trim() !== '';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.contentContainer}>
        {/* Header */}
        <View style={[styles.header, { 
          backgroundColor: colors.card,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border 
        }]}>
          <View>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Total Spent</Text>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              {isLoading ? '...' : formatCurrency(getTotalSpent())}
            </Text>
          </View>
          <TouchableOpacity style={[styles.filterButton, { borderColor: colors.primary }]}>
            <Text style={[styles.filterText, { color: colors.primary }]}>This Month</Text>
            <Ionicons name="chevron-down" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

      <ScrollView style={styles.scrollView}>
        {/* Categories */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading categories...</Text>
          </View>
        ) : (
          <View style={styles.categoriesContainer}>
            {categories.map((category) => (
              <TouchableOpacity 
                key={category.id} 
                style={[styles.categoryCard, { backgroundColor: colors.card }]}
              >
                <TouchableOpacity
                  style={styles.categoryAddButton}
                  onPress={(event) => {
                    event.stopPropagation();
                    handleAddToCategory(category);
                  }}
                  accessibilityLabel={`Add new ${category.name} spending`}
                >
                  <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
                </TouchableOpacity>
                <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}> 
                  <Ionicons name={category.icon} size={20} color={category.color} />
                </View>
                <Text style={[styles.categoryName, { color: colors.text }]}>{category.name}</Text>
                <Text style={[styles.categoryAmount, { color: colors.text }]}>{formatCurrency(category.amount)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.recentTransactions}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
            <TouchableOpacity onPress={navigateToHistory}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {recentTransactions.map((transaction) => (
            <View 
              key={transaction.id} 
              style={[styles.transactionRow, { borderBottomColor: colors.border }]}
            >
              <View style={styles.transactionInfo}>
                <View style={[styles.transactionIcon, { backgroundColor: `${transaction.type === 'income' ? colors.success : colors.error}20` }]}>
                  <Ionicons 
                    name={transaction.type === 'income' ? 'trending-up' : 'trending-down'} 
                    size={16} 
                    color={transaction.type === 'income' ? colors.success : colors.error} 
                  />
                </View>
                <View>
                  <Text style={[styles.transactionDescription, { color: colors.text }]}>
                    {transaction.description}
                  </Text>
                  <Text style={[styles.transactionCategory, { color: colors.textSecondary }]}>
                    {transaction.category} • {transaction.date}
                  </Text>
                </View>
              </View>
              <Text 
                style={[
                  styles.transactionAmount, 
                  { 
                    color: transaction.type === 'income' ? colors.success : colors.error,
                  }
                ]}
              >
                {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Popup
        visible={isPopupVisible}
        onClose={handleClosePopup}
        title={`Add to ${selectedCategory?.name || ''}`}
        colors={colors}
      >
        <View style={[styles.popupContent, { paddingBottom: 10 }]}>
          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, { color: colors.text }]}>Amount</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Enter amount"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, { color: colors.text }]}>Description</Text>
            <TextInput
              style={[styles.input, styles.multilineInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter description"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.formLabel, { color: colors.text }]}>Importance</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              value={importance}
              onChangeText={setImportance}
              placeholder="e.g. High, Medium, Low"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton, { backgroundColor: colors.card }]}
              onPress={handleClosePopup}
            >
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, !isFormValid && styles.disabledButton, { backgroundColor: colors.primary }]}
              onPress={handleSaveSpending}
              disabled={!isFormValid || isSubmitting}
            >
              <Text style={[styles.saveButtonText, { color: colors.card }, !isFormValid && { color: colors.textSecondary }]}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Popup>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingBottom: 24, // Add bottom padding to ensure content isn't hidden behind the tab bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterText: {
    marginRight: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
    padding: 16,
    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 8,
  },
  categoryCard: {
    width: '48%',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryAddButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  recentTransactions: {
    marginTop: 8,
    paddingBottom: 24, // Extra padding at the bottom of the scroll view
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  transactionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDescription: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionCategory: {
    fontSize: 12,
    opacity: 0.7,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '600',
  },
  popupContent: {
    width: '100%',
    flex: 1,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    // backgroundColor will be set via inline styles
  },
  cancelButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  saveButton: {
    // backgroundColor will be set via inline styles
  },
  saveButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  disabledButtonText: {
    // color will be set via inline styles
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
  },
});
