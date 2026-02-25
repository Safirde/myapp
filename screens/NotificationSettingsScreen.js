import React from 'react';
import { StyleSheet, View, Text, Pressable, Switch, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const SETTINGS_KEY = 'notificationSettings';

const DEFAULT_SETTINGS = {
  notificationsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  flashEnabled: false,
};

export default function NotificationSettingsScreen({ navigation }) {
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

  const toggle = (key) => (value) => {
    const next = { ...settings, [key]: value };

    if (key === 'notificationsEnabled' && !value) {
      next.soundEnabled = false;
      next.vibrationEnabled = false;
      next.flashEnabled = false;
    }

    if (key !== 'notificationsEnabled' && value) {
      next.notificationsEnabled = true;
    }

    persist(next);
  };

  const bg = '#f5f7fb';
  const card = '#ffffff';
  const text = '#0f172a';
  const sub = '#475569';
  const primary = '#0e7c74';

  const Row = ({ icon, title, value, onValueChange, disabled }) => (
    <View style={[styles.row, { backgroundColor: card }, disabled && styles.rowDisabled]}>
      <View style={styles.rowLeft}>
        <View style={[styles.iconWrap, { backgroundColor: 'rgba(14,124,116,0.12)' }, disabled && styles.iconWrapDisabled]}>
          <Ionicons name={icon} size={20} color={disabled ? '#94a3b8' : primary} />
        </View>
        <View style={styles.rowTextCol}>
          <Text style={[styles.rowTitle, { color: disabled ? '#94a3b8' : text }]}>{title}</Text>
        </View>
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

  const disabledSub = !settings.notificationsEnabled;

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
        <Text style={[styles.headerTitle, { color: text }]}>การแจ้งเตือน</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.section, { backgroundColor: card }]}> 
          <Text style={[styles.sectionTitle, { color: text }]}>ตัวเลือก</Text>
          <Text style={[styles.sectionHint, { color: sub }]}>ปรับการแจ้งเตือนและเอฟเฟกต์การเตือน</Text>
        </View>

        <Row
          icon="notifications-outline"
          title="เปิด/ปิดการแจ้งเตือน"
          value={settings.notificationsEnabled}
          onValueChange={toggle('notificationsEnabled')}
          disabled={false}
        />

        <Row
          icon="volume-high-outline"
          title="เสียงแจ้งเตือน"
          value={settings.soundEnabled}
          onValueChange={toggle('soundEnabled')}
          disabled={disabledSub}
        />

        <Row
          icon="phone-portrait-outline"
          title="เสียงสั่น"
          value={settings.vibrationEnabled}
          onValueChange={toggle('vibrationEnabled')}
          disabled={disabledSub}
        />

        <Row
          icon="flash-outline"
          title="ไฟกระพิบ"
          value={settings.flashEnabled}
          onValueChange={toggle('flashEnabled')}
          disabled={disabledSub}
        />

        <View style={[styles.footer, { backgroundColor: card }]}>
          <Text style={[styles.footerText, { color: sub }]}>การตั้งค่าจะถูกบันทึกอัตโนมัติ</Text>
        </View>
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
    fontSize: 18,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 22,
    gap: 12,
  },
  section: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  sectionHint: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  rowDisabled: {
    opacity: 0.7,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapDisabled: {
    backgroundColor: 'rgba(148,163,184,0.18)',
  },
  rowTextCol: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  footer: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});
