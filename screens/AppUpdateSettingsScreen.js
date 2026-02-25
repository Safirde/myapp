import React from 'react';
import { StyleSheet, View, Text, Pressable, Switch, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const SETTINGS_KEY = 'appUpdateSettings';

const DEFAULT_SETTINGS = {
  autoUpdate: false,
  allowCellular: false,
  updateNotifications: false,
};

export default function AppUpdateSettingsScreen({ navigation }) {
  const [settings, setSettings] = React.useState(DEFAULT_SETTINGS);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SETTINGS_KEY);
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = React.useCallback(async (next) => {
    setSettings(next);
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const setValue = (key) => (value) => {
    const next = { ...settings, [key]: value };
    if (key === 'autoUpdate' && !value) {
      next.allowCellular = false;
    }
    if (key === 'allowCellular' && value) {
      next.autoUpdate = true;
    }
    persist(next);
  };

  const bg = '#f5f7fb';
  const card = '#ffffff';
  const text = '#0f172a';
  const sub = '#475569';
  const primary = '#0e7c74';

  const Row = ({ title, description, value, onValueChange, disabled }) => (
    <View style={[styles.row, { backgroundColor: card }, disabled && styles.rowDisabled]}>
      <View style={styles.rowTextCol}>
        <Text style={[styles.rowTitle, { color: disabled ? '#94a3b8' : text }]}>{title}</Text>
        <Text style={[styles.rowDesc, { color: disabled ? '#94a3b8' : sub }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: '#cbd5e1', true: primary }}
        thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation?.goBack()}
          style={({ pressed }) => [styles.headerIcon, pressed && styles.headerIconPressed]}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color={text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: text }]}>การตั้งค่าการอัปเดตแอป</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { color: text }]}>การอัปเดตแอป</Text>

        <Row
          title="อัพเดต Signmate โดยอัตโนมัติ"
          description="ดาวน์โหลดการอัปเดตแอปอัตโนมัติ"
          value={settings.autoUpdate}
          onValueChange={setValue('autoUpdate')}
          disabled={false}
        />

        <Row
          title="อนุญาตการอัปเดตผ่านเครือข่าย ฯ ๆ"
          description="ดาวน์โหลดการอัปเดตโดยใช้อินเทอร์เน็ตมือถือเมื่อไม่มี WiFi ทั้งนี้อาจจะมีค่าบริการอินเทอร์เน็ต"
          value={settings.allowCellular}
          onValueChange={setValue('allowCellular')}
          disabled={!settings.autoUpdate}
        />

        <View style={styles.divider} />

        <Text style={[styles.sectionHeader, { color: text }]}>การแจ้งเตือน</Text>

        <Row
          title="มีอัพเดตสำหรับ Sign Mate"
          description="รับการแจ้งเตือนเมื่อมีอัพเดต"
          value={settings.updateNotifications}
          onValueChange={setValue('updateNotifications')}
          disabled={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Platform.OS === 'web' ? 'rgba(0,0,0,0.04)' : 'transparent',
  },
  headerIconPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 22,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 10,
  },
  row: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rowDisabled: {
    opacity: 0.7,
  },
  rowTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  rowDesc: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#0f172a',
    opacity: 0.12,
    marginVertical: 10,
  },
});
