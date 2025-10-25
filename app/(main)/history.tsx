import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_CONFIG } from '../../lib/apiConfig';
import { TokenStorage } from '../../lib/tokenStorage';

type Transaction = {
  id: string;
  category: string;
  description: string;
  amount: number;
  type: 'expense' | 'income';
  date: string;
  timestamp: number; // Full timestamp for precise sorting
  importance?: 'High' | 'Medium' | 'Low';
  incomeStream?: {
    id: string;
    name: string;
    icon: string;
  };
};

export default function HistoryScreen() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [incomeTransactions, setIncomeTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingIncome, setIsLoadingIncome] = useState(false);
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');

  const fetchIncomeTransactions = async () => {
    try {
      setIsLoadingIncome(true);
      const token = await TokenStorage.getToken();
      if (!token) {
        Alert.alert('Error', 'No authentication token found. Please log in again.');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/income/transactions`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const formattedTransactions = data.transactions.map((item: any) => ({
            id: item.id,
            category: item.incomeStream.name,
            description: item.description || 'Income transaction',
            amount: item.amount,
            type: 'income' as const,
            date: new Date(item.createdAt).toISOString().split('T')[0],
            timestamp: new Date(item.createdAt).getTime(),
            incomeStream: item.incomeStream
          }));
          setIncomeTransactions(formattedTransactions);
        }
      } else {
        Alert.alert('Error', 'Failed to load income transactions');
      }
    } catch (error) {
      console.error('Error fetching income transactions:', error);
      Alert.alert('Error', 'Failed to load income transactions');
    } finally {
      setIsLoadingIncome(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const token = await TokenStorage.getToken();
      if (!token) {
        Alert.alert('Error', 'No authentication token found. Please log in again.');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SPENDING}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const formattedTransactions = data.spending.map((item: any) => ({
            id: item.id,
            category: item.categoryName,
            description: item.description,
            amount: item.amount,
            type: 'expense' as const,
            date: new Date(item.date).toISOString().split('T')[0],
            timestamp: new Date(item.date).getTime(),
            importance: item.importance
          }));
          setTransactions(formattedTransactions);
        }
      } else {
        Alert.alert('Error', 'Failed to load transactions');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      Alert.alert('Error', 'Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Load expenses when all or expense filter is active
    if (filter === 'all' || filter === 'expense') {
      fetchTransactions();
    }

    // Load income transactions when all or income filter is active
    if (filter === 'all' || filter === 'income') {
      fetchIncomeTransactions();
    }
  }, [filter]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const filteredTransactions = (() => {
    const allTransactions = [
      ...transactions, // expenses
      ...incomeTransactions // income
    ];

    // Sort all transactions by timestamp in descending order (newest first)
    allTransactions.sort((a, b) => b.timestamp - a.timestamp);

    if (filter === 'all') return allTransactions;
    if (filter === 'expense') return transactions;
    if (filter === 'income') return incomeTransactions;
    return allTransactions;
  })();

  const toggleFilter = (newFilter: 'all' | 'expense' | 'income') => {
    setFilter(newFilter);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.contentContainer}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Transaction History</Text>
        </View>

        {/* Tab Navigation */}
        <View style={[styles.tabContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.tabButton, filter === 'all' && [styles.activeTab, { backgroundColor: `${colors.primary}20`, borderColor: colors.primary }]]}
            onPress={() => toggleFilter('all')}
          >
            <Text style={[styles.tabText, { color: colors.textSecondary }, filter === 'all' && { color: colors.primary, fontWeight: 'bold' as const }]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, filter === 'expense' && [styles.activeTab, { backgroundColor: `${colors.primary}20`, borderColor: colors.primary }]]}
            onPress={() => toggleFilter('expense')}
          >
            <Text style={[styles.tabText, { color: colors.textSecondary }, filter === 'expense' && { color: colors.primary, fontWeight: 'bold' as const }]}>Expenses</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, filter === 'income' && [styles.activeTab, { backgroundColor: `${colors.primary}20`, borderColor: colors.primary }]]}
            onPress={() => toggleFilter('income')}
          >
            <Text style={[styles.tabText, { color: colors.textSecondary }, filter === 'income' && { color: colors.primary, fontWeight: 'bold' as const }]}>Income</Text>
          </TouchableOpacity>
        </View>

      <ScrollView style={styles.scrollView}>
        {isLoading || isLoadingIncome ? (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              {isLoading ? 'Loading expenses...' : 'Loading income...'}
            </Text>
          </View>
        ) : filteredTransactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {filter === 'all' ? 'No transactions yet' : `No ${filter} transactions`}
            </Text>
          </View>
        ) : (
          filteredTransactions.map((transaction) => (
            <View
              key={transaction.id}
              style={[
                styles.transactionCard,
                {
                  backgroundColor: colors.card,
                  borderLeftColor: transaction.type === 'expense' ? colors.error : colors.success,
                }
              ]}
            >
              <View style={styles.transactionIcon}>
                {transaction.type === 'income' && transaction.incomeStream ? (
                  <Ionicons
                    name={transaction.incomeStream.icon as any}
                    size={24}
                    color={colors.success}
                  />
                ) : (
                  <Ionicons
                    name={transaction.type === 'expense' ? 'arrow-up-circle' : 'arrow-down-circle'}
                    size={24}
                    color={transaction.type === 'expense' ? colors.error : colors.success}
                  />
                )}
              </View>
              <View style={styles.transactionInfo}>
                <Text style={[styles.transactionDescription, { color: colors.text }]}>
                  {transaction.description}
                </Text>
                <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                  {transaction.category} • {transaction.date}
                  {transaction.importance && ` • ${transaction.importance}`}
                </Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  {
                    color: transaction.type === 'expense' ? colors.error : colors.success,
                  }
                ]}
              >
                {transaction.type === 'expense' ? '-' : '+'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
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
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  activeTab: {
    // Background and border colors are set inline using theme colors
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    // Colors are set inline using theme colors
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  transactionIcon: {
    marginRight: 16,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    opacity: 0.8,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
});
