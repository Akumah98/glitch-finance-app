import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  Easing,
  interpolate,
  useAnimatedReaction,
  runOnJS,
} from 'react-native-reanimated';

export interface StatefulButtonProps {
  onPress: () => Promise<void>;
  children: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  loadingText?: string;
  successText?: string;
  disabled?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const StatefulButton = ({
  onPress,
  children,
  style,
  textStyle,
  loadingText = 'Processing...',
  successText = 'Done!',
  disabled = false,
}: StatefulButtonProps) => {
  const [state, setState] = React.useState<'idle' | 'loading' | 'success'>('idle');
  const progress = useSharedValue(0);
  const buttonOpacity = useSharedValue(1);
  const loadingBarOpacity = useSharedValue(0);
  const successOpacity = useSharedValue(0);

  const buttonStyle = useAnimatedStyle(() => ({
    opacity: withTiming(buttonOpacity.value, { duration: 200 }),
    backgroundColor: withTiming(state === 'success' ? '#00cc6a' : '#00ff88', { duration: 300 }),
    transform: [{ 
      scale: withTiming(disabled ? 0.98 : 1, { duration: 200 })
    }]
  }));

  const loadingBarStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    opacity: withTiming(loadingBarOpacity.value, { duration: 300 }),
    backgroundColor: withTiming(progress.value > 0.7 ? '#00ff88' : '#00cc6a', { duration: 500 }),
  }));

  const successStyle = useAnimatedStyle(() => ({
    opacity: successOpacity.value,
    transform: [{
      scale: withTiming(successOpacity.value > 0 ? 1 : 0.8, { duration: 300 })
    }]
  }));

  const handlePress = async () => {
    if (state !== 'idle' || disabled) return;

    try {
      setState('loading');
      progress.value = 0;
      buttonOpacity.value = 0.7;
      loadingBarOpacity.value = 1;
      
      // Animate the loading bar
      progress.value = withTiming(1, { duration: 2000, easing: Easing.linear });
      
      // Execute the provided async function
      await onPress();
      
      // Show success state
      setState('success');
      loadingBarOpacity.value = 0;
      successOpacity.value = 1;
      buttonOpacity.value = 1;
      
      // Reset after success
      await new Promise(resolve => setTimeout(resolve, 1000));
      successOpacity.value = withTiming(0, { duration: 200 });
      setState('idle');
    } catch (error) {
      console.error('Button action failed:', error);
      buttonOpacity.value = 1;
      loadingBarOpacity.value = 0;
      successOpacity.value = 0;
      setState('idle');
    }
  };

  const getButtonContent = () => {
    switch (state) {
      case 'loading':
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.buttonText, textStyle, { marginRight: 8 }]}>
              {loadingText}
            </Text>
            <Animated.View style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: '#111',
              borderTopColor: 'transparent',
              transform: [{ rotate: progress.value * 720 + 'deg' }]
            }} />
          </View>
        );
      case 'success':
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.buttonText, textStyle, { color: '#111' }]}>
              {successText}
            </Text>
            <Animated.Text style={[styles.successIcon, { opacity: successOpacity }]}>
              ✓
            </Animated.Text>
          </View>
        );
      default:
        return (
          <Text style={[
            styles.buttonText, 
            textStyle, 
            disabled && styles.disabledText
          ]}>
            {children}
          </Text>
        );
    }
  };

  return (
    <View style={[styles.container, style]}>
      <AnimatedTouchable
        onPress={handlePress}
        style={[
          styles.button,
          buttonStyle,
          disabled && styles.disabled,
          { borderColor: state === 'success' ? '#00ff00' : '#00ff00' },
        ]}
        activeOpacity={0.8}
        disabled={disabled || state !== 'idle'}
      >
        {getButtonContent()}
      </AnimatedTouchable>
      <Animated.View style={[styles.loadingBar, loadingBarStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 12,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00ff88',
    flexDirection: 'row',
    minHeight: 56,
    borderWidth: 0,
  },
  buttonText: {
    color: '#111',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  loadingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 4,
    backgroundColor: '#00cc6a',
    opacity: 1,
  },
  disabled: {
    backgroundColor: '#cccccc',
    shadowOpacity: 0,
  },
  disabledText: {
    color: '#666',
  },
  successIcon: {
    marginLeft: 8,
  },
});

export default StatefulButton;
