import React from 'react';
import { StyleSheet, View, Text, Pressable, FlatList, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackProfileHeader from '../components/BackProfileHeader';

const OBJECT_WORDS = ['หนังสือ', 'ปากกา', 'ดินสอ', 'โทรศัพท์', 'คอมพิวเตอร์', 'แก้ว', 'จาน', 'ช้อน', 'กระเป๋า', 'กุญแจ', 'นาฬิกา', 'เสื้อ'];

export default function ObjectConsonantsScreen({ navigation }) {
  const renderItem = ({ item }) => {
    return <ObjectWordButton label={item} navigation={navigation} />;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="สิ่งของ" />

        <FlatList
          data={OBJECT_WORDS}
          keyExtractor={(x) => x}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

function ObjectWordButton({ label, navigation }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <Pressable
      onPress={() => {
        navigation?.navigate('ObjectConsonantDetail', { object: label });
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
    flex: 1,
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
    marginHorizontal: 6,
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
    fontSize: 18,
    fontWeight: '800',
    marginTop: -2,
  },
});
