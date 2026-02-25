import React from 'react';
import { StyleSheet, View, Text, Pressable, Modal, Image, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebaseConfig';

export default function ProfileModal({
  navigation,
  visible,
  onRequestClose,
  accountName,
  setAccountName,
  committedEmail,
  setCommittedEmail,
  profileImageUri,
  setProfileImageUri,
}) {
  const [firstName, setFirstName] = React.useState(accountName ? accountName.split(/\s+/)[0] : '');
  const [lastName, setLastName] = React.useState(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
  const [email, setEmail] = React.useState(committedEmail || '');
  const [password, setPassword] = React.useState('');
  const [editingField, setEditingField] = React.useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = React.useState(false);

  const firstNameInputRef = React.useRef(null);
  const lastNameInputRef = React.useRef(null);
  const emailInputRef = React.useRef(null);
  const passwordInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!visible) return;
    setFirstName(accountName ? accountName.split(/\s+/)[0] : '');
    setLastName(accountName ? accountName.split(/\s+/).slice(1).join(' ') : '');
    setEmail(committedEmail || '');
    setPassword('');
    setEditingField(null);
  }, [visible, accountName, committedEmail]);

  const closeAndDiscard = () => {
    setEditingField(null);
    setPassword('');
    onRequestClose?.();
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } finally {
      navigation?.replace?.('Login');
    }
  };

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

      setProfileImageUri?.(uri);
      await AsyncStorage.setItem('profileImageUri', uri);
    } catch {
      alert('ไม่สามารถเลือกรูปได้');
    }
  };

  const save = () => {
    const fullName = `${firstName} ${lastName}`.trim();
    setAccountName?.(fullName || accountName);
    setCommittedEmail?.(email);
    onRequestClose?.();
  };

  return (
    <Modal visible={!!visible} transparent animationType="fade" onRequestClose={closeAndDiscard}>
      <Pressable style={styles.modalOverlay} onPress={closeAndDiscard}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <View style={styles.modalTopRow}>
            <Text style={styles.modalTitle}>บัญชี</Text>
            <Pressable
              onPress={closeAndDiscard}
              style={({ pressed }) => [styles.modalClose, pressed && styles.modalClosePressed]}
              hitSlop={8}
            >
              <Ionicons name="close" size={18} color="#111827" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.identityCol}>
              <Pressable
                onPress={pickProfileImage}
                style={({ pressed }) => [styles.avatarWrap, pressed && styles.avatarWrapPressed]}
                hitSlop={10}
              >
                <Image
                  source={{ uri: profileImageUri || 'https://i.pravatar.cc/128?img=5' }}
                  style={styles.avatar}
                />
                <View style={styles.avatarEditBadge} pointerEvents="none">
                  <Ionicons name="pencil" size={14} color="#ffffff" />
                </View>
              </Pressable>

              <View style={styles.nameCenter}>
                <Text style={styles.nameText}>{accountName || 'User'}</Text>
              </View>
            </View>

            <View style={styles.form}>
              <Text style={styles.label}>ชื่อ</Text>
              <View style={styles.inputRow}>
                <TextInput
                  ref={firstNameInputRef}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="ชื่อ"
                  style={[styles.input, editingField === 'firstName' ? styles.inputEditable : styles.inputReadOnly]}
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
                  style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
                  hitSlop={6}
                >
                  <Ionicons name="create-outline" size={18} color="#6b7280" />
                </Pressable>
              </View>

              <Text style={styles.label}>นามสกุล</Text>
              <View style={styles.inputRow}>
                <TextInput
                  ref={lastNameInputRef}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="นามสกุล"
                  style={[styles.input, editingField === 'lastName' ? styles.inputEditable : styles.inputReadOnly]}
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
                  style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
                  hitSlop={6}
                >
                  <Ionicons name="create-outline" size={18} color="#6b7280" />
                </Pressable>
              </View>

              <Text style={styles.label}>อีเมล</Text>
              <View style={styles.inputRow}>
                <TextInput
                  ref={emailInputRef}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="อีเมล"
                  style={[styles.input, editingField === 'email' ? styles.inputEditable : styles.inputReadOnly]}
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
                  style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
                  hitSlop={6}
                >
                  <Ionicons name="create-outline" size={18} color="#6b7280" />
                </Pressable>
              </View>

              <Text style={styles.label}>รหัสผ่าน</Text>
              <View style={styles.inputRow}>
                <TextInput
                  ref={passwordInputRef}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="รหัสผ่าน"
                  style={[styles.input, editingField === 'password' ? styles.inputEditable : styles.inputReadOnly]}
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
                  style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
                  hitSlop={6}
                >
                  <Ionicons name="create-outline" size={18} color="#6b7280" />
                </Pressable>
              </View>
            </View>
          </ScrollView>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={save}
              style={({ pressed }) => [styles.actionButton, styles.saveButton, pressed && styles.actionButtonPressed]}
              hitSlop={10}
            >
              <Text style={styles.saveButtonText}>บันทึก</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowLogoutConfirm(true)}
              style={({ pressed }) => [styles.actionButton, styles.logoutButton, pressed && styles.actionButtonPressed]}
              hitSlop={10}
            >
              <Ionicons name="log-out-outline" size={18} color="#ffffff" />
              <Text style={styles.logoutButtonText}>ออกจากระบบ</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>

      <Modal
        visible={showLogoutConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutConfirm(false)}
      >
        <Pressable style={styles.confirmOverlay} onPress={() => setShowLogoutConfirm(false)}>
          <Pressable style={styles.confirmCard} onPress={() => {}}>
            <Text style={styles.confirmTitle}>แน่ใจที่จะออกจากระบบใช่มั้ย</Text>
            <View style={styles.confirmActions}>
              <Pressable
                onPress={() => setShowLogoutConfirm(false)}
                style={({ pressed }) => [styles.confirmButton, styles.confirmButtonSecondary, pressed && styles.confirmButtonPressed]}
              >
                <Text style={styles.confirmButtonSecondaryText}>ยกเลิก</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  setShowLogoutConfirm(false);
                  closeAndDiscard();
                  await handleLogout();
                }}
                style={({ pressed }) => [styles.confirmButton, styles.confirmButtonPrimary, pressed && styles.confirmButtonPressed]}
              >
                <Text style={styles.confirmButtonPrimaryText}>ออกจากระบบ</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '82%',
    borderRadius: 18,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  modalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  modalClosePressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  content: {
    paddingBottom: 10,
  },
  identityCol: {
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 10,
  },
  avatarWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarEditBadge: {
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
  nameCenter: {
    marginTop: 8,
    alignItems: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  form: {
    paddingTop: 6,
  },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    backgroundColor: '#ffffff',
  },
  inputReadOnly: {
    color: 'rgba(17,24,39,0.55)',
  },
  inputEditable: {
    color: '#111827',
  },
  iconBtn: {
    width: 40,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  iconBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 14,
    paddingTop: 12,
    paddingBottom: 4,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  saveButton: {
    backgroundColor: '#0f6f6a',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    gap: 8,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    paddingTop: 4,
    paddingBottom: 12,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
  },
  confirmButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  confirmButtonSecondary: {
    backgroundColor: '#f3f4f6',
  },
  confirmButtonSecondaryText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  confirmButtonPrimary: {
    backgroundColor: '#ff0000ff',
  },
  confirmButtonPrimaryText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
});
