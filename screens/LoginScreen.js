import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  Pressable,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import {
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth } from '../config/firebaseConfig';
import { db } from '../config/firebaseConfig';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [isLoginHovered, setIsLoginHovered] = useState(false);

  const googleWebClientId =
    Constants?.expoConfig?.extra?.googleWebClientId ??
    Constants?.manifest2?.extra?.expoClient?.extra?.googleWebClientId ??
    Constants?.manifest?.extra?.googleWebClientId;

  const googleAndroidClientId =
    Constants?.expoConfig?.extra?.googleAndroidClientId ??
    Constants?.manifest2?.extra?.expoClient?.extra?.googleAndroidClientId ??
    Constants?.manifest?.extra?.googleAndroidClientId;

  const googleIosClientId =
    Constants?.expoConfig?.extra?.googleIosClientId ??
    Constants?.manifest2?.extra?.expoClient?.extra?.googleIosClientId ??
    Constants?.manifest?.extra?.googleIosClientId;

  const googleExpoClientId =
    Constants?.expoConfig?.extra?.googleExpoClientId ??
    Constants?.manifest2?.extra?.expoClient?.extra?.googleExpoClientId ??
    Constants?.manifest?.extra?.googleExpoClientId;

  const isExpoGo = Constants?.appOwnership === 'expo';

  const resolvedAndroidClientId =
    googleAndroidClientId || googleExpoClientId || googleWebClientId || undefined;

  const [request, response, promptAsync] = Google.useAuthRequest(
    isExpoGo
      ? {
          webClientId: googleWebClientId,
          expoClientId: googleExpoClientId,
          androidClientId: resolvedAndroidClientId,
        }
      : {
          webClientId: googleWebClientId,
          androidClientId: resolvedAndroidClientId,
          iosClientId: googleIosClientId,
          expoClientId: googleExpoClientId,
        }
  );

  const validateForm = () => {
    if (!email.trim() || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่าน');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('รูปแบบอีเมลไม่ถูกต้อง');
      return false;
    }

    return true;
  };

  const handleResetPassword = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      Alert.alert('ลืมรหัสผ่าน', 'กรุณากรอกอีเมลที่ใช้สมัครสมาชิกก่อน');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      Alert.alert('ลืมรหัสผ่าน', 'รูปแบบอีเมลไม่ถูกต้อง');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, trimmed);
      Alert.alert('ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว', `ระบบได้ส่งลิงก์ไปที่ ${trimmed}`);
    } catch (err) {
      console.log('Reset password error:', err);
      if (err?.code === 'auth/user-not-found') {
        Alert.alert('ไม่พบบัญชีผู้ใช้', 'ไม่พบผู้ใช้งานอีเมลนี้ในระบบ');
      } else if (err?.code === 'auth/invalid-email') {
        Alert.alert('อีเมลไม่ถูกต้อง', 'กรุณาตรวจสอบอีเมลอีกครั้ง');
      } else if (err?.code === 'auth/too-many-requests') {
        Alert.alert('ทำรายการบ่อยเกินไป', 'กรุณารอสักครู่แล้วลองใหม่');
      } else {
        Alert.alert('รีเซ็ตรหัสผ่านไม่สำเร็จ', err?.message ?? 'เกิดข้อผิดพลาด');
      }
    }
  };

  const upsertUserProfile = async (user) => {
    if (!user?.uid) {
      return;
    }

    const displayName = String(user?.displayName ?? '').trim();
    const emailValue = String(user?.email ?? '').trim();

    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        email: emailValue,
        displayName: displayName,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  React.useEffect(() => {
    const run = async () => {
      if (response?.type !== 'success') {
        return;
      }

      try {
        setIsGoogleLoading(true);
        setError('');

        const idToken = response?.params?.id_token;
        if (!idToken) {
          setError('Google Sign-In ไม่สำเร็จ (ไม่พบ id_token)');
          return;
        }

        const credential = GoogleAuthProvider.credential(idToken);
        const userCredential = await signInWithCredential(auth, credential);
        await upsertUserProfile(userCredential?.user);
        const signedInEmail = (userCredential?.user?.email ?? '').toLowerCase();

        if (signedInEmail === 'khunmaeexaedmin41@gmail.com') {
          navigation?.replace('AdminUserManagement');
        } else {
          navigation?.replace('Main');
        }
      } catch (err) {
        console.log('Google login error:', err);
        setError(err?.message ?? 'เข้าสู่ระบบด้วย Google ล้มเหลว');
      } finally {
        setIsGoogleLoading(false);
      }
    };

    run();
  }, [navigation, response]);

  const handleLogin = async () => {
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('Login successful:', userCredential.user.email);

      await upsertUserProfile(userCredential?.user);

      const signedInEmail = (userCredential?.user?.email ?? '').toLowerCase();

      setIsLoading(false);
      if (signedInEmail === 'khunmaeexaedmin41@gmail.com') {
        navigation?.replace('AdminUserManagement');
      } else {
        navigation?.replace('Main');
      }
    } catch (err) {
      setIsLoading(false);
      console.log('Login error:', err);

      if (err.code === 'auth/user-not-found') {
        setError('ไม่พบบัญชีผู้ใช้นี้');
      } else if (err.code === 'auth/wrong-password') {
        setError('รหัสผ่านไม่ถูกต้อง');
      } else if (err.code === 'auth/invalid-email') {
        setError('อีเมลไม่ถูกต้อง');
      } else {
        setError('เข้าสู่ระบบล้มเหลว โปรดลองอีกครั้ง');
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
          <Image
            source={require('../assets/signmat logo  remove background.png')}
            style={styles.logo}
            resizeMode="contain"
          />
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
                placeholder="กรอกรหัสผ่าน"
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
        </View>

        <Pressable
          onPress={handleLogin}
          disabled={isLoading}
          onHoverIn={Platform.OS === 'web' ? () => setIsLoginHovered(true) : undefined}
          onHoverOut={Platform.OS === 'web' ? () => setIsLoginHovered(false) : undefined}
          style={({ pressed }) => [
            styles.button,
            styles.loginButton,
            (isLoginHovered || pressed) && styles.buttonActive,
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>เข้าสู่ระบบ</Text>
          )}
        </Pressable>

        <Pressable onPress={handleResetPassword} disabled={isLoading || isGoogleLoading} style={styles.forgotButton}>
          <Text style={styles.forgotButtonText}>ลืมรหัสผ่าน?</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            if (!googleWebClientId) {
              Alert.alert('ตั้งค่าไม่ครบ', 'กรุณาใส่ googleWebClientId ใน app.json ก่อน');
              return;
            }
            if (isExpoGo) {
              if (!googleExpoClientId) {
                Alert.alert('ตั้งค่าไม่ครบ', 'คุณใช้ Expo Go อยู่ กรุณาใส่ googleExpoClientId ใน app.json ก่อน');
                return;
              }
              promptAsync({ useProxy: true });
              return;
            }

            if (Platform.OS === 'android' && !googleAndroidClientId) {
              Alert.alert('ตั้งค่าไม่ครบ', 'กรุณาใส่ googleAndroidClientId ใน app.json ก่อน');
              return;
            }

            promptAsync();
          }}
          disabled={!request || isGoogleLoading}
          style={({ pressed }) => [
            styles.button,
            styles.googleButton,
            pressed && styles.buttonPressed,
            (!request || isGoogleLoading) && styles.buttonDisabled,
          ]}
        >
          {isGoogleLoading ? (
            <ActivityIndicator color="#111" size="small" />
          ) : (
            <Text style={styles.googleButtonText}>เข้าสู่ระบบด้วย Google</Text>
          )}
        </Pressable>

        {/* Register Link */}
        <View style={styles.registerLinkContainer}>
          <Text style={styles.registerLinkText}>ยังไม่มีบัญชี? </Text>
          <TouchableOpacity
            onPress={() => navigation?.replace('Register')}
            disabled={isLoading}
          >
            <Text style={styles.registerLink}>สมัครสมาชิก</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  logo: {
    width: 275,
    height: 225,
    marginBottom: -50,
    marginTop: -40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#546e7a',
    marginBottom: 15,
  },
  loginLabel: {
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
  loginButton: {
    backgroundColor: '#0e6665',
  },
  googleButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ddd',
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
  googleButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  forgotButton: {
    alignSelf: 'center',
    paddingVertical: 6,
    marginBottom: 12,
  },
  forgotButtonText: {
    color: '#1a5f5f',
    fontSize: 13,
    fontWeight: '700',
  },
  registerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerLinkText: {
    fontSize: 13,
    color: '#666',
  },
  registerLink: {
    fontSize: 13,
    color: '#1a5f5f',
    fontWeight: '600',
  },
});
