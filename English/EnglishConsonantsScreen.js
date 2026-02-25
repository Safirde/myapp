import React from 'react';
import { StyleSheet, View, Text, Pressable, FlatList, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackProfileHeader from '../components/BackProfileHeader';

const ENGLISH_LETTERS = [
  'A','B','C','D','E','F','G','H','I','J','K','L','M',
  'N','O','P','Q','R','S','T','U','V','W','X','Y','Z'
];

export default function EnglishConsonantsScreen({ navigation }) {
  const renderItem = ({ item,index }) => {
    return <LetterButton label={item} index={index} navigation={navigation} />;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="พยัญชนะภาษาอังกฤษ" />

        <FlatList
          data={ENGLISH_LETTERS}
          keyExtractor={(x) => x}
          renderItem={renderItem}
          numColumns={4}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

function LetterButton({ label,index, navigation }) {
  const [hovered, setHovered] = React.useState(false);

    const isZ = label === 'Z';

  return (
    <Pressable
      onPress={() => {
        navigation?.navigate('EnglishConsonantDetail', { letter: label });
      }}
      onHoverIn={Platform.OS === 'web' ? () => setHovered(true) : undefined}
      onHoverOut={Platform.OS === 'web' ? () => setHovered(false) : undefined}
      style={({ pressed }) => [
        styles.item,
        (hovered || pressed) && styles.itemActive,
        pressed && styles.itemPressed,
        isZ && styles.zShift,   // 👈 ดันเฉพาะ Z
      ]}
    >
      <Text style={styles.itemText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({

  zShift: {
  left:-170, // ≈ width(66) + gap
},

  safe: {
    flex: 1,
    backgroundColor: '#f5f6f7',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 18,
  },
  grid: {
    paddingBottom: 10,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  item: {
    width: 66,
    height: 66,
    borderRadius: 12,
    backgroundColor: '#0e7c74',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 2,
    transform: [{ scale: 1 }],
  },
  itemActive: {
    backgroundColor: '#0c6a63',
    transform: [{ scale: 1.03 }],
  },
  itemPressed: {
    transform: [{ scale: 0.98 }],
  },
  itemText: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    marginTop: -2,
  },
});
