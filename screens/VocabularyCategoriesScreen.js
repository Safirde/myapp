import React from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, Platform, Image, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { auth } from '../config/firebaseConfig';
import { signOut } from 'firebase/auth';

export default function VocabularyCategoriesScreen({ navigation }) {
  const user = auth.currentUser;
  const emailLabel = user?.email ? user.email.split('@')[0] : '';
  const initialDisplayName = user?.displayName?.trim();
  const [accountName, setAccountName] = React.useState(initialDisplayName || emailLabel);
  const [committedEmail, setCommittedEmail] = React.useState(user?.email || '');
  const [profileImageUri, setProfileImageUri] = React.useState(null);
  const [appSettings, setAppSettings] = React.useState({ mode: 'light', fontScale: 1, theme: 'green' });

  const [showProfileModal, setShowProfileModal] = React.useState(false);
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);

  const [firstName, setFirstName] = React.useState(accountName ? accountName.split(/\s+/)[0] : '');
  const [lastName, setLastName] = React.useState(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
  const [email, setEmail] = React.useState(user?.email || '');
  const [password, setPassword] = React.useState('');
  const [editingField, setEditingField] = React.useState(null);
  const firstNameInputRef = React.useRef(null);
  const lastNameInputRef = React.useRef(null);
  const emailInputRef = React.useRef(null);
  const passwordInputRef = React.useRef(null);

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

  const themePrimary =
    appSettings.theme === 'blue' ? '#2563eb' : appSettings.theme === 'purple' ? '#7c3aed' : '#0e7c74';
  const isDark = appSettings.mode === 'dark';
  const bg = isDark ? '#0b1220' : '#e9eef2';
  const headerBg = themePrimary;
  const textOnHeader = isDark ? '#e5e7eb' : '#ffffff';
  const cardBg = isDark ? '#111827' : '#ffffff';
  const cardText = isDark ? '#e5e7eb' : '#0f172a';
  const titleTextStyle = {
    fontSize: 18 * (appSettings.fontScale || 1),
    color: cardText,
  };

  React.useEffect(() => {
    if (!showProfileModal) return;
    setFirstName(accountName ? accountName.split(/\s+/)[0] : '');
    setLastName(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
    setEmail(committedEmail);
    setPassword('');
    setEditingField(null);
  }, [showProfileModal, accountName, committedEmail]);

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

 const CategoryCard = ({ title, onPress, leftIconSource, leftIconStyle, titleTextStyle, cardStyle }) => {
    const [hovered, setHovered] = React.useState(false);

    return (
      <Pressable
        onPress={onPress}
        onHoverIn={Platform.OS === 'web' ? () => setHovered(true) : undefined}
        onHoverOut={Platform.OS === 'web' ? () => setHovered(false) : undefined}
        style={({ pressed }) => [
          styles.card,
          cardStyle,
          (hovered || pressed) && styles.cardActive,
          pressed && styles.cardPressed,
        ]}
      >
        {leftIconSource ? (
          <View style={styles.cardTitleRow}>
            <Image source={leftIconSource} style={[styles.cardLeftIcon, leftIconStyle]} resizeMode="contain" />
            <Text style={[styles.cardTitle, titleTextStyle]}>{title}</Text>
          </View>
        ) : (
          <Text style={[styles.cardTitle, titleTextStyle]}>{title}</Text>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { backgroundColor: headerBg }]}>
        <View style={styles.headerShade} />

        <View style={styles.headerTop}>
          <Pressable
            onPress={() => setShowProfileModal(true)}
            style={({ pressed }) => [styles.profileHeaderLeft, pressed && styles.profileHeaderLeftPressed]}
            hitSlop={8}
          >
            <View style={styles.avatarWrap}>
              <Image
                source={{ uri: profileImageUri || 'https://i.pravatar.cc/120?img=5' }}
                style={styles.avatar}
              />
            </View>
            <View style={styles.profileHeaderTextCol}>
              <Text
                style={[styles.profileHeaderName, { color: textOnHeader, fontSize: 20 * (appSettings.fontScale || 1) }]}
                numberOfLines={1}
              >
                {accountName || 'User'}
              </Text>
              <Text
                style={[styles.profileHeaderSub, { color: isDark ? 'rgba(229,231,235,0.85)' : 'rgba(255,255,255,0.85)', fontSize: 14 * (appSettings.fontScale || 1) }]}
                numberOfLines={1}
              >
                {committedEmail || ''}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => navigation?.goBack()}
            style={({ pressed }) => [styles.headerIconButton, pressed && styles.headerIconButtonPressed]}
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={22} color="#e7fffb" />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CategoryCard
          title="พยัญชนะภาษาไทย"
          leftIconSource={require('../assets/กขคง.png')}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('ThaiConsonants')}
        />

        <CategoryCard
          title="พยัญชนะภาษาอังกฤษ"
          leftIconSource={require('../assets/abc.png')}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('EnglishConsonants')}
        />

        <CategoryCard
          title="ตัวเลขอารบิก"
          leftIconSource={require('../assets/123.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('ArabicConsonants')}
        />

        <CategoryCard
          title="ครอบครัว"
          leftIconSource={require('../assets/family.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('FamilyConsonants')}
        />

        <CategoryCard
          title="กริยา"
          leftIconSource={require('../assets/verb.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('VerbConsonants')}
        />

        <CategoryCard
          title="สถานที่"
          leftIconSource={require('../assets/park.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('PlaceConsonants')}
        />

        <CategoryCard
          title="สิ่งของ"
          leftIconSource={require('../assets/objects.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('ObjectConsonants')}
        />

        <CategoryCard
          title="สัตว์"
          leftIconSource={require('../assets/animal.png')}
          leftIconStyle={styles.cardLeftIconShift}
          titleTextStyle={titleTextStyle}
          cardStyle={{ backgroundColor: cardBg }}
          onPress={() => navigation?.navigate('AnimalConsonants')}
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
        visible={showProfileModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProfileModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowProfileModal(false)}>
          <Pressable style={styles.profileModalCard} onPress={() => {}}>
            <View style={styles.profileModalTopRow}>
              <Text style={styles.profileModalTitle}>บัญชี</Text>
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
                  <View style={styles.profileAvatarEditBadge} pointerEvents="none">
                    <Ionicons name="pencil" size={14} color="#ffffff" />
                  </View>
                </Pressable>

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
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    backgroundColor: '#0e7c74',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 20,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: 'hidden',
    height: 110,
  },
  headerShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profileHeaderLeftPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  profileHeaderTextCol: {
    maxWidth: 180,
  },
  profileHeaderName: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  profileHeaderSub: {
    marginTop: 2,
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
  },
  avatarWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerIconButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  greeting: {
    marginTop: 12,
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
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
  profileModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    overflow: 'hidden',
  },
  profileModalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileModalTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6a87c6ff',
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
  profileIdentityColumn: {
    marginTop: 12,
    flexDirection: 'column',
    alignItems: 'center',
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
  profileAvatar: {
    width: 70,
    height: 70,
  },
  profileAvatarEditBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e7c74',
    borderWidth: 2,
    borderColor: '#ffffff',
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
  content: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 18,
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
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cardLeftIcon: {
    width:95,
    height: 95,
  },
  cardLeftIconShift: {
    transform: [{ translateX: -30 }],
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
});
