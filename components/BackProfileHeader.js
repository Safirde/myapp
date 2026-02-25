import React from 'react';
import { StyleSheet, View, Text, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../config/firebaseConfig';
import ProfileModal from './ProfileModal';

export default function BackProfileHeader({ navigation, title }) {
  const user = auth.currentUser;
  const emailLabel = user?.email ? user.email.split('@')[0] : '';
  const initialDisplayName = user?.displayName?.trim();

  const [accountName, setAccountName] = React.useState(initialDisplayName || emailLabel);
  const [committedEmail, setCommittedEmail] = React.useState(user?.email || '');
  const [profileImageUri, setProfileImageUri] = React.useState(null);
  const [showProfileModal, setShowProfileModal] = React.useState(false);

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

  return (
    <>
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => navigation?.goBack()}
          style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </Pressable>

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <Pressable
          onPress={() => setShowProfileModal(true)}
          style={({ pressed }) => [styles.avatarButton, pressed && styles.avatarButtonPressed]}
          hitSlop={8}
        >
          <Image
            source={{ uri: profileImageUri || 'https://i.pravatar.cc/120?img=5' }}
            style={styles.avatar}
          />
        </Pressable>
      </View>

      <ProfileModal
        navigation={navigation}
        visible={showProfileModal}
        onRequestClose={() => setShowProfileModal(false)}
        accountName={accountName}
        setAccountName={setAccountName}
        committedEmail={committedEmail}
        setCommittedEmail={setCommittedEmail}
        profileImageUri={profileImageUri}
        setProfileImageUri={setProfileImageUri}
      />
    </>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0e7c74',
    borderBottomWidth: 5,
    borderColor: 'rgba(248, 121, 70, 1)',
    borderRadius: 0,
    width: '115%',
    marginTop: -22,
    transform: [{ translateX: -25 }],
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },
  iconButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    paddingHorizontal: 10,
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },
  avatarButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  avatar: {
    width: 40,
    height: 40,
  },
});
