import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput, TouchableWithoutFeedback } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Popup from '../components/Modal';
import { API_CONFIG } from '../../lib/apiConfig';
import { TokenStorage } from '../../lib/tokenStorage';

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedStreams, setSelectedStreams] = useState<string[]>([]);

  // Add income modal state
  const [isAddIncomeVisible, setIsAddIncomeVisible] = useState(false);
  const [incomeName, setIncomeName] = useState('');
  const [incomeIcon, setIncomeIcon] = useState('cash-outline');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add transaction modal state
  const [isAddTransactionVisible, setIsAddTransactionVisible] = useState(false);
  const [selectedIncomeId, setSelectedIncomeId] = useState<string>('');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionDescription, setTransactionDescription] = useState('');
  const [isTransactionSubmitting, setIsTransactionSubmitting] = useState(false);

  // Income streams state
  const [incomeStreams, setIncomeStreams] = useState<any[]>([]);
  const [isLoadingStreams, setIsLoadingStreams] = useState(true);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const router = useRouter();

  const handleAddIncome = () => {
    setIsAddIncomeVisible(true);
  };

  const handleCloseAddIncome = () => {
    setIsAddIncomeVisible(false);
    setIncomeName('');
    setIncomeIcon('cash-outline');
  };

  const handleSaveIncome = async () => {
    if (!incomeName.trim()) {
      Alert.alert('Error', 'Please enter an income stream name');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await TokenStorage.getToken();
      if (!token) {
        Alert.alert('Error', 'Authentication required');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/income`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: incomeName.trim(),
          icon: incomeIcon,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Income stream added successfully!');
        handleCloseAddIncome();
        // Refresh income streams to show the new one
        fetchIncomeStreams();
      } else {
        Alert.alert('Error', data.message || 'Failed to add income stream');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add income stream');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMenuPress = () => {
    setShowDropdown(!showDropdown);
  };

  const handleDeleteStreams = () => {
    setShowDropdown(false);
    setIsDeleteMode(true);
    setSelectedStreams([]);
  };

  const handleCombineStreams = () => {
    setShowDropdown(false);
    alert('Combine income streams functionality coming soon!');
  };

  const handleCancelDelete = () => {
    setIsDeleteMode(false);
    setSelectedStreams([]);
  };

  const handleStreamSelect = (streamId: string) => {
    setSelectedStreams(prev => 
      prev.includes(streamId) 
        ? prev.filter(id => id !== streamId)
        : [...prev, streamId]
    );
  };

  const handleConfirmDelete = async () => {
    if (selectedStreams.length === 0) {
      Alert.alert('No Selection', 'Please select at least one income stream to delete.');
      return;
    }

    Alert.alert(
      'Delete Income Streams',
      `Are you sure you want to delete ${selectedStreams.length} income stream${selectedStreams.length > 1 ? 's' : ''}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await TokenStorage.getToken();
              if (!token) {
                Alert.alert('Error', 'Authentication required');
                return;
              }

              // Delete each selected stream
              const deletePromises = selectedStreams.map(streamId => 
                fetch(`${API_CONFIG.BASE_URL}/api/income/${streamId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                  },
                })
              );

              const responses = await Promise.all(deletePromises);
              const failedDeletes = [];
              
              responses.forEach((response, index) => {
                if (!response.ok) {
                  failedDeletes.push(selectedStreams[index]);
                }
              });

              if (failedDeletes.length === 0) {
                Alert.alert('Success', `${selectedStreams.length} income stream${selectedStreams.length > 1 ? 's' : ''} deleted successfully!`);
                // Refresh the income streams list
                fetchIncomeStreams();
                setIsDeleteMode(false);
                setSelectedStreams([]);
              } else {
                Alert.alert('Partial Success', `${selectedStreams.length - failedDeletes.length} stream${selectedStreams.length - failedDeletes.length > 1 ? 's' : ''} deleted. ${failedDeletes.length} failed.`);
                // Still refresh to update the list
                fetchIncomeStreams();
                setIsDeleteMode(false);
                setSelectedStreams([]);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete income streams. Please try again.');
              console.error('Delete error:', error);
            }
          }
        }
      ]
    );
  };

  const handleAddTransaction = async () => {
    if (!transactionAmount.trim()) {
      Alert.alert('Error', 'Please enter an amount');
      return;
    }

    const amount = parseFloat(transactionAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount greater than 0');
      return;
    }

    setIsTransactionSubmitting(true);
    try {
      const token = await TokenStorage.getToken();
      if (!token) {
        Alert.alert('Error', 'Authentication required');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/income/${selectedIncomeId}/transaction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: transactionAmount.trim(),
          description: transactionDescription.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Transaction added successfully!');
        // Clear form
        setTransactionAmount('');
        setTransactionDescription('');
        setSelectedIncomeId('');
        setIsAddTransactionVisible(false);
        // Refresh income streams to show updated amount
        fetchIncomeStreams();
      } else {
        Alert.alert('Error', data.message || 'Failed to add transaction');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add transaction. Please try again.');
      console.error('Add transaction error:', error);
    } finally {
      setIsTransactionSubmitting(false);
    }
  };

  // Fetch income streams from API
  const fetchIncomeStreams = async () => {
    try {
      setIsLoadingStreams(true);
      const token = await TokenStorage.getToken();
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/income`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setIncomeStreams(data.income || []);
      } else {
        console.error('Failed to fetch income streams:', data.message);
      }
    } catch (error) {
      console.error('Error fetching income streams:', error);
    } finally {
      setIsLoadingStreams(false);
    }
  };

  // Load income streams on component mount
  useEffect(() => {
    fetchIncomeStreams();
  }, []);

  // Calculate totals from real data
  const totalIncome = incomeStreams.reduce((sum, item) => sum + item.amount, 0);
  const totalChange = incomeStreams.length > 0 ? ((totalIncome - (totalIncome / 1.1)) / (totalIncome / 1.1)) * 100 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#00ff00" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Income Activity</Text>
          <TouchableOpacity onPress={handleMenuPress} style={styles.menuButton}>
            <Ionicons name="ellipsis-vertical" size={24} color="#00ff00" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.totalContainer}>
          <Text style={styles.subtitle}>Total Income</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalIncome)}</Text>
          <View style={[styles.changeContainer, { backgroundColor: totalChange >= 0 ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)' }]}>
            <Ionicons 
              name={totalChange >= 0 ? 'trending-up' : 'trending-down'} 
              size={16} 
              color={totalChange >= 0 ? '#00ff00' : '#ff0000'} 
            />
            <Text style={[styles.changeText, { color: totalChange >= 0 ? '#00ff00' : '#ff0000' }]}>
              {formatPercentage(totalChange)} from last month
            </Text>
          </View>
        </View>
      </View>

      {/* Dropdown Menu */}
      {showDropdown && (
        <TouchableWithoutFeedback onPress={() => setShowDropdown(false)}>
          <View style={styles.dropdownOverlay}>
            <View style={styles.dropdown}>
              <TouchableOpacity style={styles.dropdownItem} onPress={handleDeleteStreams}>
                <Ionicons name="trash-outline" size={20} color="#ff4444" />
                <Text style={[styles.dropdownText, { color: '#ff4444' }]}>Delete Income Streams</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dropdownItem} onPress={handleCombineStreams}>
                <Ionicons name="git-merge-outline" size={20} color="#00ff00" />
                <Text style={styles.dropdownText}>Combine Income Streams</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* Delete Mode Header */}
      {isDeleteMode && (
        <View style={styles.deleteModeHeader}>
          <View style={styles.deleteModeTitleContainer}>
            <Text style={styles.deleteModeTitle}>Select streams to delete</Text>
          </View>
          <View style={styles.deleteModeButtons}>
            <TouchableOpacity onPress={handleCancelDelete} style={styles.cancelButton}>
              <Ionicons name="close" size={20} color="#00ff00" />
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirmDelete}
              style={[styles.confirmButton, { opacity: selectedStreams.length > 0 ? 1 : 0.5 }]}
              disabled={selectedStreams.length === 0}
            >
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.confirmText}>Delete ({selectedStreams.length})</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView style={styles.scrollView}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Income Streams</Text>
          <Text style={styles.incomeCount}>{incomeStreams.length} streams</Text>
        </View>
        
        {isLoadingStreams ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading income streams...</Text>
          </View>
        ) : incomeStreams.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="cash-outline" size={48} color="#666" />
            <Text style={styles.emptyText}>No income streams yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add your first income stream</Text>
          </View>
        ) : (
          incomeStreams.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[
                styles.incomeCard, 
                isDeleteMode && { borderWidth: 2, borderColor: selectedStreams.includes(item.id) ? '#00ff00' : '#333' }
              ]}
              onPress={isDeleteMode ? () => handleStreamSelect(item.id) : undefined}
              disabled={!isDeleteMode}
            >
              {isDeleteMode && (
                <View style={styles.checkboxContainer}>
                  <View style={[
                    styles.checkbox,
                    selectedStreams.includes(item.id) && styles.checkboxSelected
                  ]}>
                    {selectedStreams.includes(item.id) && (
                      <Ionicons name="checkmark" size={16} color="#000" />
                    )}
                  </View>
                </View>
              )}
              {!isDeleteMode && (
                <TouchableOpacity
                  style={styles.incomeAddButton}
                  onPress={(event) => {
                    event.stopPropagation();
                    setSelectedIncomeId(item.id);
                    setIsAddTransactionVisible(true);
                  }}
                  accessibilityLabel={`Add transaction to ${item.name} income`}
                >
                  <Ionicons name="add-circle-outline" size={22} color="#00ff00" />
                </TouchableOpacity>
              )}
              <View style={styles.cardHeader}>
                <View style={[styles.changeContainer, { 
                  backgroundColor: item.amount >= 0 ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)',
                  marginRight: 8
                }]}>
                  <Ionicons 
                    name={item.amount >= 0 ? 'trending-up' : 'trending-down'} 
                    size={14} 
                    color={item.amount >= 0 ? '#00ff00' : '#ff0000'} 
                  />
                  <Text style={[styles.changeText, { color: item.amount >= 0 ? '#00ff00' : '#ff0000' }]}>
                    {item.amount >= 0 ? '+' : ''}{item.amount.toFixed(1)}%
                  </Text>
                </View>
                <Text style={styles.incomeName}>{item.name}</Text>
              </View>
              <View style={styles.cardContent}>
                <View style={[
                  styles.incomeIcon, 
                  { 
                    backgroundColor: item.amount < 0 ? 'rgba(255, 0, 0, 0.1)' : 'rgba(0, 255, 0, 0.1)',
                    borderColor: item.amount < 0 ? 'rgba(255, 0, 0, 0.3)' : 'rgba(0, 255, 0, 0.3)'
                  }
                ]}>
                  <Ionicons 
                    name={item.icon || 'cash-outline'} 
                    size={20} 
                    color={item.amount < 0 ? '#ff4444' : '#00ff00'} 
                  />
                </View>
                <Text style={styles.incomeAmount}>{formatCurrency(item.amount)}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={handleAddIncome}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#000" />
      </TouchableOpacity>

      {/* Add Income Modal */}
      <Popup
        visible={isAddIncomeVisible}
        onClose={handleCloseAddIncome}
        title="Add Income Stream"
        colors={{
          background: '#0a0a0a',
          card: '#111',
          text: '#fff',
          textSecondary: '#666',
          border: 'rgba(0, 255, 0, 0.2)',
          primary: '#00ff00'
        }}
      >
        <View style={styles.modalContent}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Income Stream Name</Text>
            <TextInput
              style={styles.input}
              value={incomeName}
              onChangeText={setIncomeName}
              placeholder="e.g. Freelance Work, Rental Income"
              placeholderTextColor="#666"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Icon</Text>
            <View style={styles.iconSelector}>
              {['cash-outline', 'briefcase-outline', 'home-outline', 'car-outline', 'card-outline', 'wallet-outline'].map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconOption,
                    incomeIcon === icon && styles.iconOptionSelected
                  ]}
                  onPress={() => setIncomeIcon(icon)}
                >
                  <Ionicons name={icon as any} size={24} color={incomeIcon === icon ? '#fff' : '#00ff00'} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCloseAddIncome}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, !incomeName.trim() && styles.disabledButton]}
              onPress={handleSaveIncome}
              disabled={!incomeName.trim() || isSubmitting}
            >
              <Text style={[styles.saveButtonText, !incomeName.trim() && { color: '#666' }]}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Popup>

      {/* Add Transaction Modal */}
      <Popup
        visible={isAddTransactionVisible}
        onClose={() => {
          setIsAddTransactionVisible(false);
          setTransactionAmount('');
          setTransactionDescription('');
          setSelectedIncomeId('');
        }}
        title="Add Income Transaction"
        colors={{
          background: '#0a0a0a',
          card: '#111',
          text: '#fff',
          textSecondary: '#666',
          border: 'rgba(0, 255, 0, 0.2)',
          primary: '#00ff00'
        }}
      >
        <View style={styles.modalContent}>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Amount</Text>
            <TextInput
              style={styles.input}
              value={transactionAmount}
              onChangeText={setTransactionAmount}
              placeholder="Enter amount (e.g. 500.00)"
              placeholderTextColor="#666"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              value={transactionDescription}
              onChangeText={setTransactionDescription}
              placeholder="Enter description (e.g. Monthly salary)"
              placeholderTextColor="#666"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setIsAddTransactionVisible(false);
                setTransactionAmount('');
                setTransactionDescription('');
                setSelectedIncomeId('');
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, !transactionAmount.trim() && styles.disabledButton]}
              onPress={handleAddTransaction}
              disabled={!transactionAmount.trim() || isTransactionSubmitting}
            >
              <Text style={[styles.saveButtonText, !transactionAmount.trim() && { color: '#666' }]}>
                {isTransactionSubmitting ? 'Adding...' : 'Add Transaction'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Popup>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 20,
    backgroundColor: '#111',
    borderBottomWidth: 1,
    borderBottomColor: '#1e1e1e',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  menuButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00ff00',
  },
  dropdown: {
    position: 'absolute',
    top: 80,
    right: 20,
    backgroundColor: '#111',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  dropdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    minWidth: 180,
  },
  dropdownText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#fff',
  },
  deleteModeHeader: {
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  deleteModeTitleContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  deleteModeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  deleteModeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  cancelButtonText: {
    marginLeft: 4,
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelText: {
    marginLeft: 4,
    color: '#00ff00',
    fontSize: 14,
    fontWeight: '500',
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#ff4444',
    borderRadius: 6,
  },
  confirmText: {
    marginLeft: 4,
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  checkboxContainer: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -12 }],
    zIndex: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#00ff00',
    borderColor: '#00ff00',
  },
  totalContainer: {
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#a0f0a0',
    marginBottom: 4,
    opacity: 0.8,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 255, 0, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 8,
  },
  changeText: {
    marginLeft: 4,
    fontSize: 13,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff00',
    textShadowColor: 'rgba(0, 255, 0, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  incomeCount: {
    fontSize: 14,
    color: '#666',
  },
  incomeCard: {
    backgroundColor: '#111',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
    position: 'relative',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  incomeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  incomeName: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '500',
    marginRight: 8,
  },
  incomeAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
  incomeAddButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00ff00',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalContent: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#fff',
  },
  iconSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconOptionSelected: {
    borderColor: '#00ff00',
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 24,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#00ff00',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#000',
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
