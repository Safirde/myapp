import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable, Platform, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function HomeScreen({ navigation }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        <Image
          source={require('../assets/signmat logo  remove background.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Sign Mate</Text>
        <Text style={styles.subtitle}>Your Communication Bridge</Text>

        <Pressable
          onPress={() => navigation?.navigate('Login')}
          onHoverIn={Platform.OS === 'web' ? () => setIsHovered(true) : undefined}
          onHoverOut={Platform.OS === 'web' ? () => setIsHovered(false) : undefined}
          style={({ pressed }) => [
            styles.button,
            (isHovered || pressed) && styles.buttonActive,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>เริ่ม</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logo: {
  width: 325,
  height: 275,
  marginBottom: -75,
  marginTop: -80, // 
  },
  title: {
    fontSize: 38,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#607d8b',
    marginBottom: 28,
  },
  button: {
    minWidth: 160,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f6f6a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    transform: [{ scale: 1 }],
  },
  buttonActive: {
    backgroundColor: '#0c5f5b',
    transform: [{ scale: 1.03 }],
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
