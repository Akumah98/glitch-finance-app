import React, { ReactNode } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View, TouchableWithoutFeedback, Animated, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type PopupProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  showCloseButton?: boolean;
  colors?: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    primary: string;
  };
};

const Popup: React.FC<PopupProps> = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  colors,
}) => {
  const scaleValue = React.useRef(new Animated.Value(0.8)).current;
  const opacityValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: true,
          damping: 20,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.timing(opacityValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles(colors).keyboardAvoidingView}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles(colors).overlay, { opacity: opacityValue }]}>
            <TouchableWithoutFeedback>
              <Animated.View
                style={[
                  styles(colors).container,
                  {
                    transform: [{ scale: scaleValue }],
                    opacity: opacityValue,
                  },
                ]}
              >
                <View style={styles(colors).header}>
                  <Text
                    style={styles(colors).title}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {title}
                  </Text>
                  {showCloseButton && (
                    <TouchableOpacity onPress={onClose} style={styles(colors).closeButton}>
                      <Ionicons name="close" size={24} color={colors?.textSecondary || "#6B7280"} />
                    </TouchableOpacity>
                  )}
                </View>
                <ScrollView
                  style={styles(colors).scrollContent}
                  contentContainerStyle={styles(colors).scrollContentContainer}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {children}
                </ScrollView>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = (colors?: PopupProps['colors']) => StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-start', // Changed from 'center' to 'flex-start'
    alignItems: 'center',
    padding: 20,
    paddingTop: 60, // Add top padding to position modal lower on screen
  },
  container: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: colors?.card || '#111',
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%', // Increased from 80% since we have more space now
    borderWidth: 1,
    borderColor: colors?.border || 'rgba(0, 255, 0, 0.2)',
    shadowColor: colors?.primary || '#00ff88',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors?.text || '#fff',
    flex: 1,
  },
  closeButton: {
    padding: 4,
    marginLeft: 12,
  },
  scrollContent: {
    maxHeight: '100%',
  },
  scrollContentContainer: {
    flexGrow: 1,
  },
});

export default Popup;