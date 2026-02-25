import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';

export default function RegisterScreen({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userType, setUserType] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isRegisterHovered, setIsRegisterHovered] = useState(false);

  const validateForm = () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน');
      return false;
    }

    if (!userType) {
      setError('กรุณาเลือกประเภทผู้ใช้งาน');
      return false;
    }

    if (!acceptTerms || !acceptPrivacy) {
      setError('กรุณายอมรับเงื่อนไขการให้บริการและนโยบายความเป็นส่วนตัวก่อนสมัครใช้บริการ');
      return false;
    }

    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return false;
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('รูปแบบอีเมลไม่ถูกต้อง');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    let success = false;
    try {
      // Create user account with Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update user profile with display name
      await updateProfile(user, {
        displayName: `${firstName} ${lastName}`,
      });

      // Save additional user data to Firestore
      // Use a timeout wrapper so the UI won't hang indefinitely if network/firestore stalls
      const promiseWithTimeout = (p, ms) => {
        let timer;
        return Promise.race([
          p,
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('firestore-timeout')) , ms);
          }),
        ]).finally(() => clearTimeout(timer));
      };

      await promiseWithTimeout(
        setDoc(doc(db, 'users', user.uid), {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          displayName: `${firstName} ${lastName}`,
          userType,
          acceptTerms,
          acceptPrivacy,
          createdAt: new Date(),
          uid: user.uid,
        }),
        10000 // 10s timeout
      );

      success = true;
      console.log('Registration success for:', user.uid);
    } catch (err) {
      console.log('Registration error code:', err?.code);
      console.log('Registration error message:', err?.message);
      console.log('Full registration error:', err);

      // Handle specific Firebase errors
      if (err?.code === 'auth/email-already-in-use') {
        setError('อีเมลนี้ถูกใช้งานแล้ว');
      } else if (err?.code === 'auth/invalid-email') {
        setError('อีเมลไม่ถูกต้อง');
      } else if (err?.code === 'auth/weak-password') {
        setError('รหัสผ่านไม่แข็งแรง');
      } else {
        setError(`การลงทะเบียนล้มเหลว: ${err?.message ?? 'เกิดข้อผิดพลาด'}`);
      }
    } finally {
      // Always clear loading state
      setIsLoading(false);
      // Only show success modal when all steps succeed
      if (success) {
        setShowSuccessModal(true);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Sign Mate</Text>
          <Text style={styles.subtitle}>Your Communication Bridge</Text>

        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* First Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>ชื่อ</Text>
            <TextInput
              style={styles.input}
              placeholder="กรอกชื่อของคุณ"
              placeholderTextColor="#bbb"
              value={firstName}
              onChangeText={(text) => {
                setFirstName(text);
                setError('');
              }}
              editable={!isLoading}
            />
          </View>

          {/* Last Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>นามสกุล</Text>
            <TextInput
              style={styles.input}
              placeholder="กรอกนามสกุลของคุณ"
              placeholderTextColor="#bbb"
              value={lastName}
              onChangeText={(text) => {
                setLastName(text);
                setError('');
              }}
              editable={!isLoading}
            />
          </View>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>อีเมล</Text>
            <TextInput
              style={styles.input}
              placeholder="กรอกอีเมล"
              placeholderTextColor="#bbb"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>รหัสผ่าน</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="กรอกรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
                placeholderTextColor="#bbb"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                disabled={isLoading}
                style={styles.eyeButton}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="#546e7a"
                />
              </Pressable>
            </View>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>ยืนยันรหัสผ่าน</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                placeholderTextColor="#bbb"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setError('');
                }}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowConfirmPassword((v) => !v)}
                disabled={isLoading}
                style={styles.eyeButton}
                hitSlop={8}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="#546e7a"
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>ประเภทผู้ใช้งาน</Text>

            <Pressable
              onPress={() => {
                setUserType('hearing_impaired');
                setError('');
              }}
              disabled={isLoading}
              style={styles.checkRow}
              hitSlop={8}
            >
              <View style={[styles.checkBox, userType === 'hearing_impaired' && styles.checkBoxChecked]}>
                {userType === 'hearing_impaired' ? <Ionicons name="checkmark" size={18} color="#0b3b2a" /> : null}
              </View>
              <Text style={styles.checkLabel}>ผู้บกพร่องทางการได้ยิน</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setUserType('general');
                setError('');
              }}
              disabled={isLoading}
              style={styles.checkRow}
              hitSlop={8}
            >
              <View style={[styles.checkBox, userType === 'general' && styles.checkBoxChecked]}>
                {userType === 'general' ? <Ionicons name="checkmark" size={18} color="#0b3b2a" /> : null}
              </View>
              <Text style={styles.checkLabel}>บุคคลทั่วไป</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setAcceptTerms((v) => !v);
                setError('');
              }}
              disabled={isLoading}
              style={styles.radioRow}
              hitSlop={8}
            >
              <View style={[styles.radioDot, acceptTerms && styles.radioDotChecked]} />
              <Text style={styles.radioLabel}>ยอมรับเงื่อนไขในการให้บริการ</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setAcceptPrivacy((v) => !v);
                setError('');
              }}
              disabled={isLoading}
              style={styles.radioRow}
              hitSlop={8}
            >
              <View style={[styles.radioDot, acceptPrivacy && styles.radioDotChecked]} />
              <Text style={styles.radioLabel}>ยอมรับนโยบายความเป็นส่วนตัว</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={handleRegister}
          disabled={isLoading}
          onHoverIn={Platform.OS === 'web' ? () => setIsRegisterHovered(true) : undefined}
          onHoverOut={Platform.OS === 'web' ? () => setIsRegisterHovered(false) : undefined}
          style={({ pressed }) => [
            styles.button,
            styles.registerButton,
            (isRegisterHovered || pressed) && styles.buttonActive,
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>สมัครสมาชิก</Text>
          )}
        </Pressable>

        {/* Login Link */}
        <View style={styles.loginLinkContainer}>
          <Text style={styles.loginLinkText}>มีบัญชีอยู่แล้ว? </Text>
          <TouchableOpacity
            onPress={() => navigation?.replace('Login')}
            disabled={isLoading}
          >
            <Text style={styles.loginLink}>เข้าสู่ระบบ</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSuccessModal}
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <View style={styles.successIconContainer}>
              <Text style={styles.successIcon}>✓</Text>
            </View>
            <Text style={styles.modalTitle}>สมัครสมาชิกสำเร็จ</Text>
            <Text style={styles.modalMessage}>ยินดีต้อนรับเข้าสู่ Sign Mate</Text>
            
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowSuccessModal(false);
                navigation?.replace('Login');
              }}
            >
              <Text style={styles.modalButtonText}>ไปยังหน้าเข้าสู่ระบบ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 30,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 3,
    transform: [{ translateY: 20}],
  },
  subtitle: {
    transform: [{ translateY: 20}],
    fontSize: 12,
    color: '#546e7a',
    marginBottom: 15,
  },
  registerLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a5f5f',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#c62828',
    fontSize: 13,
    fontWeight: '500',
  },
  formContainer: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  sectionBlock: {
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a5f5f',
    marginBottom: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#7cb342',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkBoxChecked: {
    backgroundColor: '#b8e986',
  },
  checkLabel: {
    fontSize: 14,
    color: '#263238',
    fontWeight: '600',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  radioDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#cfd8dc',
    backgroundColor: '#ffffff',
    marginRight: 10,
  },
  radioDotChecked: {
    backgroundColor: '#cfd8dc',
  },
  radioLabel: {
    fontSize: 14,
    color: '#263238',
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#333',
  },
  eyeButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
     opacity: 0.9,
  },
  button: {
    borderRadius: 25,
    paddingVertical: 13,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    transform: [{ scale: 1 }],
  },
  registerButton: {
    backgroundColor: '#0e6665',
  },
  buttonActive: {
    backgroundColor: '#0c5f5b',
    transform: [{ scale: 1.03 }],
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 13,
    color: '#666',
  },
  loginLink: {
    fontSize: 13,
    color: '#26c6da',
    fontWeight: '600',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 30,
    paddingVertical: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 280,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#26c6da',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    fontSize: 48,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a5f5f',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 25,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#1a5f5f',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 30,
    width: '100%',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
