import React from 'react';
import { StyleSheet, View, Text, Pressable, FlatList, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackProfileHeader from '../components/BackProfileHeader';

const FAMILY_WORDS = ['พ่อ', 'แม่', 'ลูก', 'พี่', 'น้อง', 'ปู่', 'ย่า', 'ตา', 'ยาย', 'ลุง', 'ป้า', 'อา', 'น้า'];

export default function FamilyConsonantsScreen({ navigation }) {
  const renderItem = ({ item }) => {
    return <FamilyWordButton label={item} navigation={navigation} />;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="ครอบครัว" />

        <FlatList
          data={FAMILY_WORDS}
          keyExtractor={(x) => x}
          renderItem={renderItem}
          numColumns={3}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

function FamilyWordButton({ label, navigation }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <Pressable
      onPress={() => {
        navigation?.navigate('FamilyConsonantDetail', { word: label });
      }}
      onHoverIn={Platform.OS === 'web' ? () => setHovered(true) : undefined}
      onHoverOut={Platform.OS === 'web' ? () => setHovered(false) : undefined}
      style={({ pressed }) => [
        styles.item,
        (hovered || pressed) && styles.itemActive,
        pressed && styles.itemPressed,
      ]}
    >
      <Text style={styles.itemText}>{label}</Text>
    </Pressable>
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
    width: 98,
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
    fontSize: 22,
    fontWeight: '800',
    marginTop: -2,
  },
});
