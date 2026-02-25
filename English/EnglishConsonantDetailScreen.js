import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BackProfileHeader from '../components/BackProfileHeader';

export default function EnglishConsonantDetailScreen({ navigation, route }) {
  const letter = route?.params?.letter ?? 'A';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="พยัญชนะภาษาอังกฤษ" />

        <View style={styles.card}>
          <Text style={styles.cardLetter}>{letter}</Text>
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={56} color="#9ca3af" />
            <Text style={styles.placeholderText}>ใส่รูปภาษามือตรงนี้</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f5f6f7',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  card: {
    marginTop: 14,
    width: '100%',
    height: '60%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#111827',
    backgroundColor: '#ffffff',
    padding: 14,
  },
  cardLetter: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  imagePlaceholder: {
    height: '85%',
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
  },
});
