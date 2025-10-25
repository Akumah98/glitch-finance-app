import { StyleSheet, Text, View, Animated, ImageBackground, Dimensions } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  onAnimationComplete?: () => void;
}

const SplashScreen = ({ onAnimationComplete }: SplashScreenProps) => {
  const word = 'GLITCH';
  const catchPhrase = 'Embracing the Error - Disrupt the Norm, Glitch the System.';
  const letters = word.split('');
  const [showCatchPhrase, setShowCatchPhrase] = useState(false);
  
  // Animation values for GLITCH text
  const animations = letters.map(() => ({
    translateY: useRef(new Animated.Value(-100)).current,
    opacity: useRef(new Animated.Value(0)).current,
  }));

  // Animation for catch phrase
  const catchPhraseOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Initial fall animation for GLITCH
    const fallAnimations = letters.map((_, index) => {
      return Animated.spring(animations[index].translateY, {
        toValue: 0,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
        delay: index * 100,
      });
    });

    // Fade in animation for GLITCH
    const fadeInAnimations = letters.map((_, index) => {
      return Animated.timing(animations[index].opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
        delay: index * 100,
      });
    });

    // Start fall and fade animations
    Animated.parallel([
      Animated.stagger(50, fallAnimations),
      Animated.stagger(50, fadeInAnimations)
    ]).start(() => {
      // After GLITCH animation completes, show catch phrase
      setTimeout(() => {
        setShowCatchPhrase(true);
        Animated.timing(catchPhraseOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start(() => {
          // After catch phrase is fully visible, wait a bit then call onComplete
          setTimeout(() => {
            onAnimationComplete?.();
          }, 1000);
        });
      }, 500);
    });

  }, []);

  return (
    <ImageBackground
      source={require('../../assets/images/grid-pattern.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.contentContainer}>
          <View style={styles.wordContainer}>
            {letters.map((letter, index) => (
              <Animated.Text
                key={index}
                style={[
                  styles.letter,
                  {
                    transform: [{ translateY: animations[index].translateY }],
                    opacity: animations[index].opacity,
                  },
                ]}
              >
                {letter}
              </Animated.Text>
            ))}
          </View>
          
          {showCatchPhrase && (
            <Animated.Text style={[styles.catchPhrase, { opacity: catchPhraseOpacity }]}>
              {catchPhrase}
            </Animated.Text>
          )}
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 10, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  contentContainer: {
    alignItems: 'center',
  },
  wordContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  letter: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#00ff00',
    textShadowColor: 'rgba(0, 255, 0, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginHorizontal: 3,
    fontFamily: 'sans-serif-condensed',
    letterSpacing: 1,
  },
  catchPhrase: {
    fontSize: 18,
    color: '#a0f0a0', // Light green color
    textAlign: 'center',
    lineHeight: 28,
    letterSpacing: 0.5,
    opacity: 0, // Will be animated
    textShadowColor: 'rgba(160, 240, 160, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
    maxWidth: '90%',
  },
});

export default SplashScreen;