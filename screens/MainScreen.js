import React from 'react';
import { StyleSheet, View, Text, Image, Pressable, ScrollView, Platform, Modal, ImageBackground, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { auth } from '../config/firebaseConfig';
import { signOut } from 'firebase/auth';
import { LinearGradient } from 'expo-linear-gradient';
import camera from '../assets/camera.png';
import eat from '../assets/eat.png';
import signlanguage from '../assets/signlanguage.png';
import background from '../assets/background.jpg';

export default function MainScreen({ navigation }) {
  const user = auth.currentUser;
  const emailLabel = user?.email ? user.email.split('@')[0] : '';
  const initialDisplayName = user?.displayName?.trim();
  const [accountName, setAccountName] = React.useState(initialDisplayName || emailLabel);
  const firstNameLabel = accountName ? accountName.split(/\s+/)[0] : '';
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);
  const [showProfileModal, setShowProfileModal] = React.useState(false);
  const [showSettingsModal, setShowSettingsModal] = React.useState(false);
  const [appSettings, setAppSettings] = React.useState({ mode: 'light', fontScale: 1, theme: 'green' });
  const [profileImageUri, setProfileImageUri] = React.useState(null);
  const [firstName, setFirstName] = React.useState(accountName ? accountName.split(/\s+/)[0] : '');
  const [lastName, setLastName] = React.useState(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
  const [committedEmail, setCommittedEmail] = React.useState(user?.email || '');
  const [email, setEmail] = React.useState(user?.email || '');
  const [password, setPassword] = React.useState('');
  const [editingField, setEditingField] = React.useState(null);
  const firstNameInputRef = React.useRef(null);
  const lastNameInputRef = React.useRef(null);
  const emailInputRef = React.useRef(null);
  const passwordInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!showProfileModal) return;
    setFirstName(accountName ? accountName.split(/\s+/)[0] : '');
    setLastName(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
    setEmail(committedEmail);
    setPassword('');
    setEditingField(null);
  }, [showProfileModal, accountName, committedEmail]);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('profileImageUri');
        if (mounted && saved) setProfileImageUri(saved);
      } catch {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      (async () => {
        try {
          const raw = await AsyncStorage.getItem('appSettings');
          if (!active) return;
          if (raw) {
            const parsed = JSON.parse(raw);
            setAppSettings({ mode: 'light', fontScale: 1, theme: 'green', ...parsed });
          }
        } catch {
          // ignore
        }
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const pickProfileImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        alert('กรุณาอนุญาตให้เข้าถึงรูปภาพเพื่อเปลี่ยนรูปโปรไฟล์');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      setProfileImageUri(uri);
      await AsyncStorage.setItem('profileImageUri', uri);
    } catch {
      alert('ไม่สามารถเลือกรูปได้');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } finally {
      navigation?.replace('Login');
    }
  };

  const themeColors = {
    green: { start: '#2fb3ad', end: '#0e7c74' },
    blue: { start: '#60a5fa', end: '#2563eb' },
    purple: { start: '#a78bfa', end: '#7c3aed' },
  };
  const activeTheme = themeColors[appSettings.theme] || themeColors.green;

const Card = ({ iconSource, iconBg, title, onPress }) => {
    const [hovered, setHovered] = React.useState(false);

    return (
      <Pressable
        onPress={onPress}
        onHoverIn={Platform.OS === 'web' ? () => setHovered(true) : undefined}
        onHoverOut={Platform.OS === 'web' ? () => setHovered(false) : undefined}
        style={({ pressed }) => [
          styles.card,
          (hovered || pressed) && styles.cardActive,
          pressed && styles.cardPressed,
        ]}
      >
   <View style={[styles.cardIconWrap, { backgroundColor: iconBg }]}>
  <Image
    source={iconSource}
    style={styles.cardIconImage}
    resizeMode="contain"
  />
</View>
        <Text
          style={[
            styles.cardTitle,
            {
              fontSize: 18 * (appSettings.fontScale || 1),
              color: appSettings.mode === 'dark' ? '#e5e7eb' : '#0f172a',
            },
          ]}
        >
          {title}
        </Text>
      </Pressable>
    );
  };

  return (
    <ImageBackground
  source={background}
  style={styles.bg}
  resizeMode="cover"
>
    <SafeAreaView style={styles.safe} edges={['top']}>
      <LinearGradient
  colors={[activeTheme.start, activeTheme.end]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={styles.header}
>
        <View style={styles.headerShadeTop} />
        <View style={styles.headerShadeBottom} />
        <View style={styles.headerTop}>
          <Pressable
            onPress={() => setShowSettingsModal(true)}
            style={({ pressed }) => [styles.settingsButton, pressed && styles.settingsButtonPressed]}
            hitSlop={8}
          >
            <Ionicons name="settings-outline" size={22} color="#ffffff" />
          </Pressable>

          <Pressable
            onPress={() => {
              setShowProfileModal(true);
            }}
            style={({ pressed }) => [styles.avatarWrap, pressed && styles.avatarWrapPressed]}
            hitSlop={8}
          >
            <Image
              source={{ uri: profileImageUri || 'https://i.pravatar.cc/128?img=5' }}
              style={styles.avatar}
            />
          </Pressable>

          <Pressable
            onPress={() => setShowLogoutModal(true)}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutButtonPressed]}
            hitSlop={8}
          >
            <Ionicons name="log-out-outline" size={22} color="#ffffff" />
          </Pressable>
        </View>

        <Text
          style={[
            styles.greeting,
            {
              fontSize: 28 * (appSettings.fontScale || 1),
              color: appSettings.mode === 'dark' ? '#e5e7eb' : '#ffffff',
            },
          ]}
        >
          Hi {firstNameLabel || 'there'}!
        </Text>
   </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card
          iconSource={signlanguage}
          title="หมวดคำศัพท์ภาษามือ"
          onPress={() => navigation?.navigate('VocabularyCategories')}
        />

        <Card
          iconSource={camera}
          title="สร้างประโยคจากภาพ"
          onPress={() => {}}
        />

        <Card
         iconSource={eat}
          title="ร้านอาหารที่รองรับ"
          onPress={() => {}}
        />
      </ScrollView>

      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowLogoutModal(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>แน่ใจที่จะออกจากระบบใช่มั้ย</Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowLogoutModal(false)}
                style={({ pressed }) => [styles.modalButton, styles.modalButtonSecondary, pressed && styles.modalButtonPressed]}
              >
                <Text style={styles.modalButtonSecondaryText}>ยกเลิก</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  setShowLogoutModal(false);
                  await handleLogout();
                }}
                style={({ pressed }) => [styles.modalButton, styles.modalButtonPrimary, pressed && styles.modalButtonPressed]}
              >
                <Text style={styles.modalButtonPrimaryText}>ออกจากระบบ</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showSettingsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSettingsModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowSettingsModal(false)}>
          <Pressable style={styles.settingsModalCard} onPress={() => {}}>
            <View style={styles.settingsModalTopRow}>
              <Text style={styles.settingsModalTitle}>ตั้งค่า</Text>
              <Pressable
                onPress={() => setShowSettingsModal(false)}
                style={({ pressed }) => [styles.profileModalClose, pressed && styles.profileModalClosePressed]}
                hitSlop={8}
              >
                <Ionicons name="close" size={18} color="#111827" />
              </Pressable>
            </View>

            <View style={styles.settingsList}>
              <Pressable
                onPress={() => {
                  setShowSettingsModal(false);
                  navigation?.navigate('ThemeDisplay');
                }}
                style={({ pressed }) => [styles.settingsRow, pressed && styles.settingsRowPressed]}
              >
                <Ionicons name="sunny-outline" size={28} color="#ffffffff" />
                <Text style={styles.settingsRowText}>ธีมและการแสดงผล</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowSettingsModal(false);
                  navigation?.navigate('NotificationSettings');
                }}
                style={({ pressed }) => [styles.settingsRow, pressed && styles.settingsRowPressed]}
              >
                <Ionicons name="notifications-outline" size={28} color="#ffffffff" />
                <Text style={styles.settingsRowText}>การแจ้งเตือน</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowSettingsModal(false);
                  navigation?.navigate('AppUpdateSettings');
                }}
                style={({ pressed }) => [styles.settingsRow, pressed && styles.settingsRowPressed]}
              >
                <Ionicons name="information-circle-outline" size={28} color="#ffffffff" />
                <Text style={styles.settingsRowText}>การอัปเดตแอป</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showProfileModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProfileModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowProfileModal(false)}>
          <Pressable style={styles.profileModalCard} onPress={() => {}}>
            <View style={styles.profileModalTopRow}>
              <Text style={styles.profileModalTitle}>โปรไฟล์</Text>
              <Pressable
                onPress={() => setShowProfileModal(false)}
                style={({ pressed }) => [styles.profileModalClose, pressed && styles.profileModalClosePressed]}
                hitSlop={8}
              >
                <Ionicons name="close" size={18} color="#111827" />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.profileModalContent} showsVerticalScrollIndicator={false}>
              <View style={styles.profileIdentityColumn}>
                <Pressable
                  onPress={async () => {
                    await pickProfileImage();
                  }}
                  style={({ pressed }) => [styles.profileAvatarWrap, pressed && styles.profileAvatarWrapPressed]}
                  hitSlop={10}
                >
                  <Image
                    source={{ uri: profileImageUri || 'https://i.pravatar.cc/128?img=5' }}
                    style={styles.profileAvatar}
                  />
                </Pressable>
               <View style={styles.profileAvatarEditBadge} pointerEvents="none">
                    <Ionicons name="pencil" size={14} color="#ffffff" />
                  </View>
                <View style={styles.profileNameCenter}>
                  <Text style={styles.profileModalName}>{accountName || 'User'}</Text>
                </View>
              </View>

              <View style={styles.profileForm}>
                <Text style={styles.profileFieldLabel}>ชื่อ</Text>
                <View style={styles.profileInputRow}>
                  <TextInput
                    ref={firstNameInputRef}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="ชื่อ"
                    style={[styles.profileInput, editingField === 'firstName' ? styles.profileInputEditable : styles.profileInputReadOnly]}
                    autoCapitalize="words"
                    editable={editingField === 'firstName'}
                    selectionColor="#0f6f6a"
                    onBlur={() => {
                      if (editingField === 'firstName') setEditingField(null);
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      setEditingField('firstName');
                      setTimeout(() => firstNameInputRef.current?.focus?.(), 0);
                    }}
                    style={({ pressed }) => [styles.profileInputIconButton, pressed && styles.profileInputIconButtonPressed]}
                    hitSlop={6}
                  >
                    <Ionicons name="create-outline" size={18} color="#6b7280" style={styles.profileInputIcon} />
                  </Pressable>
                </View>

                <Text style={styles.profileFieldLabel}>นามสกุล</Text>
                <View style={styles.profileInputRow}>
                  <TextInput
                    ref={lastNameInputRef}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="นามสกุล"
                    style={[styles.profileInput, editingField === 'lastName' ? styles.profileInputEditable : styles.profileInputReadOnly]}
                    autoCapitalize="words"
                    editable={editingField === 'lastName'}
                    selectionColor="#0f6f6a"
                    onBlur={() => {
                      if (editingField === 'lastName') setEditingField(null);
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      setEditingField('lastName');
                      setTimeout(() => lastNameInputRef.current?.focus?.(), 0);
                    }}
                    style={({ pressed }) => [styles.profileInputIconButton, pressed && styles.profileInputIconButtonPressed]}
                    hitSlop={6}
                  >
                    <Ionicons name="create-outline" size={18} color="#6b7280" style={styles.profileInputIcon} />
                  </Pressable>
                </View>

                <Text style={styles.profileFieldLabel}>อีเมล</Text>
                <View style={styles.profileInputRow}>
                  <TextInput
                    ref={emailInputRef}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="อีเมล"
                    style={[styles.profileInput, editingField === 'email' ? styles.profileInputEditable : styles.profileInputReadOnly]}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    editable={editingField === 'email'}
                    selectionColor="#0f6f6a"
                    onBlur={() => {
                      if (editingField === 'email') setEditingField(null);
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      setEditingField('email');
                      setTimeout(() => emailInputRef.current?.focus?.(), 0);
                    }}
                    style={({ pressed }) => [styles.profileInputIconButton, pressed && styles.profileInputIconButtonPressed]}
                    hitSlop={6}
                  >
                    <Ionicons name="create-outline" size={18} color="#6b7280" style={styles.profileInputIcon} />
                  </Pressable>
                </View>

                <Text style={styles.profileFieldLabel}>รหัสผ่าน</Text>
                <View style={styles.profileInputRow}>
                  <TextInput
                    ref={passwordInputRef}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="รหัสผ่าน"
                    style={[styles.profileInput, editingField === 'password' ? styles.profileInputEditable : styles.profileInputReadOnly]}
                    autoCapitalize="none"
                    secureTextEntry
                    editable={editingField === 'password'}
                    selectionColor="#0f6f6a"
                    onBlur={() => {
                      if (editingField === 'password') setEditingField(null);
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      setEditingField('password');
                      setTimeout(() => passwordInputRef.current?.focus?.(), 0);
                    }}
                    style={({ pressed }) => [styles.profileInputIconButton, pressed && styles.profileInputIconButtonPressed]}
                    hitSlop={6}
                  >
                    <Ionicons name="create-outline" size={18} color="#6b7280" style={styles.profileInputIcon} />
                  </Pressable>
                </View>
              </View>
            </ScrollView>

            <Pressable
              onPress={() => {
                const fullName = `${firstName} ${lastName}`.trim();
                setAccountName(fullName || accountName);
                setCommittedEmail(email);
                setShowProfileModal(false);
              }}
              style={({ pressed }) => [styles.profileSaveFab, pressed && styles.profileSaveFabPressed]}
              hitSlop={10}
            >
              <Text style={styles.profileSaveFabText}>บันทึก</Text>
            </Pressable>

            <Pressable
              onPress={async () => {
                setShowProfileModal(false);
                setShowLogoutModal(true);
              }}
              style={({ pressed }) => [styles.profileLogoutFab, pressed && styles.profileLogoutFabPressed]}
              hitSlop={10}
            >
              <Ionicons name="log-out-outline" size={18} color="#ffffff" />
              <Text style={styles.profileLogoutFabText}>ออกจากระบบ</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
bg: {
  flex: 1,
},
safe: {
  flex: 1,
  backgroundColor: 'transparent', // 👈 สำคัญ
},
  header: {
    backgroundColor: '#0e7c74',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 22,
    borderBottomLeftRadius: 22,
   borderBottomRightRadius: 22,
    overflow: 'hidden',
    height: 165,
  },
  headerShadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,

  },
  headerShadeBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
 
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSideSpacer: {
    width: 38,
    height: 38,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginTop: -40,
  },
  settingsButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  avatarWrap: {
    width: 87,
    height: 87,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.85)',
    transform: [{ scale: 1 }],
    marginTop: 12, // 👈 ดันลง
  },
  avatarWrapPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.98 }],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  logoutButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginTop: -40,
  },
  logoutButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  greeting: {
    marginTop: 1,
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 18,
    alignItems: 'center',
  },
  cardIconImage: {
  width: 80,
  height: 80,
},
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
    transform: [{ translateY: 0 }, { scale: 1 }],
  },
  cardActive: {
    transform: [{ translateY: -2 }, { scale: 1 }],
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  cardPressed: {
    transform: [{ translateY: 0 }, { scale: 0.99 }],
    opacity: 0.95,
  },
  cardIconWrap: {
    width: 86,
    height: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  profileModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    overflow: 'hidden',
  },
  settingsModalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  settingsModalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  settingsModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  settingsList: {
    gap: 14,
    paddingVertical: 4,
  },
  settingsRow: {
    width: '100%',
    borderRadius: 10,
    backgroundColor: '#0e7c74',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingsRowPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  settingsRowText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffffff',
  },
  profileModalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000ff',
  },
  profileModalClose: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  profileModalClosePressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  profileNameCenter: {
  marginTop: 12,

},
  profileModalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a', 
    textAlign: 'center',

  },
  profileIdentityColumn: {
    marginTop: 12,
    flexDirection: 'column',
    alignItems: 'center',
  },
  profileIdentityRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileAvatarWrap: {
    width: 70,
    height: 70,
    borderRadius: 26,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: 'gray',
  },
  profileAvatarWrapPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  profileAvatarEditBadge: {
    position: 'relative',
    bottom: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e7c74',
    borderWidth: 2,
    borderColor: '#ffffff',
    marginTop: -12,
    transform: [{ translateX: 25 }, { scale: 1 }],
  },
  profileModalContent: {
    paddingTop: 4,
    paddingBottom: 74,
  },
  profileForm: {
    marginTop: 14,
  },
  profileFieldLabel: {
    marginTop: 10,
    marginBottom: 6,
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
  },
  profileInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingRight: 10,
  },
  profileInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#111827',
  },
  profileInputReadOnly: {
    color: '#9ca3af',
  },
  profileInputEditable: {
    color: '#111827',
  },
  profileInputIcon: {
    marginLeft: 6,
  },
  profileInputIconButton: {
    padding: 6,
    borderRadius: 10,
  },
  profileInputIconButtonPressed: {
    opacity: 0.85,
  },
  profileLogoutFab: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#ff0000ff',
  },
  profileLogoutFabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  profileLogoutFabText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  profileSaveFab: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    minWidth: 120,
    paddingVertical: 10,
    paddingHorizontal: 18,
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
  profileSaveFabPressed: {
    backgroundColor: '#0c5f5b',
    transform: [{ scale: 0.98 }],
  },
  profileSaveFabText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  profileHeader: {
  width: '100%',          // 👈 สำคัญ
  alignItems: 'center',   // 👈 จัดกลางแนวนอน
  marginTop: 8,
},
  profileAvatar: {
    width: 70,
    height: 70,
  },
  profileModalButton: {
    marginTop: 12,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e7c74',
  },
  profileModalButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  profileModalButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: '#ff0000ff',
  },
  modalButtonPrimaryText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalButtonSecondary: {
    backgroundColor: '#f3f4f6',
  },
  modalButtonSecondaryText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  modalButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
