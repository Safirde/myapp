import React from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const SETTINGS_KEY = 'appSettings';

const DEFAULT_SETTINGS = {
  mode: 'light',
  fontScale: 1,
  theme: 'green',
};

const THEMES = {
  green: { label: 'เขียว', primary: '#0e7c74' },
  blue: { label: 'น้ำเงิน', primary: '#2563eb' },
  purple: { label: 'ม่วง', primary: '#7c3aed' },
};

export default function ThemeDisplayScreen({ navigation }) {
  const [settings, setSettings] = React.useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = React.useState(false);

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
      } finally {
        if (mounted) setLoaded(true);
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

  const isDark = settings.mode === 'dark';
  const bg = isDark ? '#0b1220' : '#f5f7fb';
  const card = isDark ? '#111827' : '#ffffff';
  const text = isDark ? '#e5e7eb' : '#0f172a';
  const sub = isDark ? '#9ca3af' : '#475569';
  const primary = THEMES[settings.theme]?.primary || THEMES.green.primary;

  const stepFont = (delta) => {
    const next = Math.max(0.85, Math.min(1.4, Number((settings.fontScale + delta).toFixed(2))));
    persist({ ...settings, fontScale: next });
  };

  const setMode = (mode) => persist({ ...settings, mode });
  const setTheme = (theme) => persist({ ...settings, theme });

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
        <Text style={[styles.headerTitle, { color: text }]}>ธีมและการแสดงผล</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.section, { backgroundColor: card }]}> 
          <Text style={[styles.sectionTitle, { color: text }]}>โหมด</Text>
          <Text style={[styles.sectionHint, { color: sub }]}>เลือกโหมดปกติหรือโหมดมืด</Text>

          <View style={styles.row}>
            <Pressable
              onPress={() => setMode('light')}
              style={({ pressed }) => [
                styles.choice,
                { borderColor: primary },
                settings.mode === 'light' && { backgroundColor: primary },
                pressed && styles.choicePressed,
              ]}
            >
              <Ionicons name="sunny-outline" size={18} color={settings.mode === 'light' ? '#fff' : text} />
              <Text style={[styles.choiceText, { color: settings.mode === 'light' ? '#fff' : text }]}>ปกติ</Text>
            </Pressable>

            <Pressable
              onPress={() => setMode('dark')}
              style={({ pressed }) => [
                styles.choice,
                { borderColor: primary },
                settings.mode === 'dark' && { backgroundColor: primary },
                pressed && styles.choicePressed,
              ]}
            >
              <Ionicons name="moon-outline" size={18} color={settings.mode === 'dark' ? '#fff' : text} />
              <Text style={[styles.choiceText, { color: settings.mode === 'dark' ? '#fff' : text }]}>มืด</Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: card }]}> 
          <Text style={[styles.sectionTitle, { color: text }]}>ขนาดตัวอักษร</Text>
          <Text style={[styles.sectionHint, { color: sub }]}>ปรับขนาดตัวอักษรให้เหมาะกับการอ่าน</Text>

          <View style={styles.fontRow}>
            <Pressable
              onPress={() => stepFont(-0.05)}
              style={({ pressed }) => [styles.fontBtn, { borderColor: primary }, pressed && styles.fontBtnPressed]}
              disabled={!loaded}
            >
              <Text style={[styles.fontBtnText, { color: text }]}>-</Text>
            </Pressable>

            <View style={styles.fontPreview}>
              <Text style={[styles.previewText, { color: text, fontSize: 16 * settings.fontScale }]}>ตัวอย่างข้อความ</Text>
              <Text style={[styles.previewSub, { color: sub }]}>ขนาด: {Math.round(settings.fontScale * 100)}%</Text>
            </View>

            <Pressable
              onPress={() => stepFont(0.05)}
              style={({ pressed }) => [styles.fontBtn, { borderColor: primary }, pressed && styles.fontBtnPressed]}
              disabled={!loaded}
            >
              <Text style={[styles.fontBtnText, { color: text }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: card }]}> 
          <Text style={[styles.sectionTitle, { color: text }]}>ธีม</Text>
          <Text style={[styles.sectionHint, { color: sub }]}>เลือกสีธีมของแอป</Text>

          <View style={styles.themeRow}>
            {Object.entries(THEMES).map(([key, value]) => {
              const selected = settings.theme === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setTheme(key)}
                  style={({ pressed }) => [
                    styles.themeChip,
                    { borderColor: selected ? value.primary : 'transparent', backgroundColor: isDark ? '#0b1220' : '#f3f4f6' },
                    pressed && styles.themeChipPressed,
                  ]}
                >
                  <View style={[styles.swatch, { backgroundColor: value.primary }]} />
                  <Text style={[styles.themeChipText, { color: text }]}>{value.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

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
    gap: 14,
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
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  choice: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  choicePressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '800',
  },
  fontRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fontBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  fontBtnText: {
    fontSize: 22,
    fontWeight: '900',
  },
  fontPreview: {
    flex: 1,
    alignItems: 'center',
  },
  previewText: {
    fontWeight: '800',
  },
  previewSub: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
  },
  themeRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  themeChip: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
  },
  themeChipPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  themeChipText: {
    fontSize: 13,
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
