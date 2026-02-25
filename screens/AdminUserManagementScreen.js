import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  TextInput,
  FlatList,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';
import BackProfileHeader from '../components/BackProfileHeader';

export default function AdminUserManagementScreen({ navigation }) {
  const [users, setUsers] = React.useState([]);
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState(null);
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [userType, setUserType] = React.useState('user');
  const [adminState, setAdminState] = React.useState({
    checked: false,
    isAdmin: false,
    uid: null,
  });

  React.useEffect(() => {
    const check = async () => {
      try {
        const uid = auth?.currentUser?.uid ?? null;
        if (!uid) {
          setAdminState({ checked: true, isAdmin: false, uid: null });
          return;
        }

        const snap = await getDoc(doc(db, 'admins', uid));
        setAdminState({ checked: true, isAdmin: snap.exists(), uid });
      } catch (err) {
        console.log('Admin check error', err);
        setAdminState({ checked: true, isAdmin: false, uid: auth?.currentUser?.uid ?? null });
      }
    };

    check();
  }, []);

  React.useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsers(data);
      },
      (err) => {
        console.log('Admin users onSnapshot error', err);
      }
    );

    return () => unsub();
  }, []);

  const openAddModal = () => {
    if (!adminState.isAdmin) {
      Alert.alert('ไม่มีสิทธิ์', 'บัญชีนี้ยังไม่ได้ถูกกำหนดเป็น admin ใน Firestore (admins/{uid})');
      return;
    }
    setEditingUser(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setUserType('user');
    setIsModalVisible(true);
  };

  const openEditModal = (u) => {
    if (!adminState.isAdmin) {
      Alert.alert('ไม่มีสิทธิ์', 'บัญชีนี้ยังไม่ได้ถูกกำหนดเป็น admin ใน Firestore (admins/{uid})');
      return;
    }
    setEditingUser(u);
    setFirstName(String(u?.firstName ?? ''));
    setLastName(String(u?.lastName ?? ''));
    setEmail(String(u?.email ?? ''));
    setUserType(String(u?.userType ?? 'user'));
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
  };

  const validate = () => {
    if (!email.trim()) {
      Alert.alert('ข้อมูลไม่ครบ', 'กรุณากรอกอีเมล');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('อีเมลไม่ถูกต้อง', 'กรุณากรอกอีเมลให้ถูกต้อง');
      return false;
    }
    return true;
  };

  const save = async () => {
    if (!adminState.isAdmin) {
      Alert.alert(
        'ไม่มีสิทธิ์',
        `ทำรายการไม่ได้ เพราะบัญชีนี้ไม่ใช่ admin\n\nวิธีแก้: ไป Firestore -> สร้างเอกสาร collection "admins" โดยใช้ Document ID = ${adminState.uid ?? '(uid)'} แล้วลองใหม่อีกครั้ง`
      );
      return;
    }
    if (!validate()) {
      return;
    }

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
      userType: userType.trim() || 'user',
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingUser?.id) {
        await updateDoc(doc(db, 'users', editingUser.id), payload);
      } else {
        await addDoc(collection(db, 'users'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      closeModal();
    } catch (err) {
      console.log('Admin users save error', err);
      if (String(err?.code ?? '') === 'permission-denied') {
        Alert.alert(
          'สิทธิ์ไม่เพียงพอ',
          'Firestore rules ไม่อนุญาตให้บัญชีนี้เพิ่ม/แก้ไขข้อมูลผู้ใช้\n\nตรวจสอบว่า:\n- ได้ Publish rules เวอร์ชันล่าสุดแล้ว\n- มีเอกสาร admins/{adminUid} ใน Firestore แล้ว'
        );
      } else {
        Alert.alert('บันทึกไม่สำเร็จ', err?.message ?? 'เกิดข้อผิดพลาด');
      }
    }
  };

  const confirmDelete = (u) => {
    if (!adminState.isAdmin) {
      Alert.alert('ไม่มีสิทธิ์', 'บัญชีนี้ยังไม่ได้ถูกกำหนดเป็น admin ใน Firestore (admins/{uid})');
      return;
    }
    Alert.alert('ลบผู้ใช้', `ต้องการลบข้อมูลของ ${u?.email ?? ''} ใช่หรือไม่?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'users', u.id));
          } catch (err) {
            console.log('Admin users delete error', err);
            if (String(err?.code ?? '') === 'permission-denied') {
              Alert.alert(
                'สิทธิ์ไม่เพียงพอ',
                'Firestore rules ไม่อนุญาตให้ลบข้อมูลผู้ใช้\n\nตรวจสอบว่า:\n- มีเอกสาร admins/{adminUid} ใน Firestore แล้ว\n- ได้ Publish rules เวอร์ชันล่าสุดแล้ว'
              );
            } else {
              Alert.alert('ลบไม่สำเร็จ', err?.message ?? 'เกิดข้อผิดพลาด');
            }
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const name = String(item?.displayName ?? '').trim();
    return (
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <Text style={styles.rowEmail}>{item?.email ?? ''}</Text>
          <Text style={styles.rowMeta}>
            {name || '-'} | {item?.userType ?? 'user'}
          </Text>
        </View>

        <View style={styles.rowActions}>
          <Pressable onPress={() => openEditModal(item)} style={styles.iconButton}>
            <Ionicons name="create-outline" size={20} color="#111827" />
          </Pressable>
          <Pressable onPress={() => confirmDelete(item)} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={20} color="#b91c1c" />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="จัดการข้อมูลผู้ใช้ (Admin)" />

        <View style={styles.headerActions}>
          <Pressable onPress={openAddModal} style={styles.addButton}>
            <Ionicons name="add" size={20} color="#ffffff" />
            <Text style={styles.addButtonText}>เพิ่มผู้ใช้</Text>
          </Pressable>
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />

        <Modal visible={isModalVisible} animationType="slide" transparent>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{editingUser ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้'}</Text>

              <Text style={styles.label}>ชื่อ</Text>
              <TextInput value={firstName} onChangeText={setFirstName} style={styles.input} placeholder="ชื่อ" />

              <Text style={styles.label}>นามสกุล</Text>
              <TextInput value={lastName} onChangeText={setLastName} style={styles.input} placeholder="นามสกุล" />

              <Text style={styles.label}>อีเมล</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="อีเมล"
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.label}>ประเภทผู้ใช้</Text>
              <TextInput value={userType} onChangeText={setUserType} style={styles.input} placeholder="user" />

              <View style={styles.modalActions}>
                <Pressable onPress={closeModal} style={[styles.modalButton, styles.modalCancel]}>
                  <Text style={styles.modalCancelText}>ยกเลิก</Text>
                </Pressable>
                <Pressable onPress={save} style={[styles.modalButton, styles.modalSave]}>
                  <Text style={styles.modalSaveText}>บันทึก</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f7f5f5ff',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  headerActions: {
    marginTop: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0e6665',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  rowLeft: {
    flex: 1,
    paddingRight: 10,
  },
  rowEmail: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  rowMeta: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    marginTop: 8,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    backgroundColor: '#f9fafb',
    color: '#111827',
  },
  modalActions: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  modalCancel: {
    backgroundColor: '#f3f4f6',
  },
  modalSave: {
    backgroundColor: '#0e6665',
  },
  modalCancelText: {
    color: '#111827',
    fontWeight: '800',
  },
  modalSaveText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
