import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import BackProfileHeader from '../components/BackProfileHeader';

/* ===============================
   MAP พยัญชนะ → วิดีโอ (44 ตัว)
   =============================== */
export const videoMap = {
  ก: require('../thailanguagehandclip/ก_H.mp4'),
  ฆ: require('../thailanguagehandclip/ฆ_H.mp4'),
  ซ: require('../thailanguagehandclip/ซ_H.mp4'),
  ญ: require('../thailanguagehandclip/ญ_H.mp4'),
  ถ: require('../thailanguagehandclip/ถ_H.mp4'),
  ผ: require('../thailanguagehandclip/ผ_H.mp4'),
  ว: require('../thailanguagehandclip/ว_H.mp4'),
  ด: require('../thailanguagehandclip/ด.เด็ก_H.mp4'),
  ต: require('../thailanguagehandclip/ต.เต่า_H.mp4'),
  บ: require('../thailanguagehandclip/บ.ใบไม้_H.mp4'),
  พ: require('../thailanguagehandclip/พ.พาน_H.mp4'),
  ฟ: require('../thailanguagehandclip/ฟ.ฟัน_H.mp4'),
  ส: require('../thailanguagehandclip/ส.เสือ_H.mp4'),
  ห: require('../thailanguagehandclip/ห.หีบ_H.mp4'),
  ฮ: require('../thailanguagehandclip/ฮ.นกฮูก_H.mp4'),
  

  
   

};

export default function ThaiConsonantDetailScreen({ navigation, route }) {
  const consonant = route?.params?.consonant ?? 'ก';

  const [videoDebug, setVideoDebug] = React.useState({
    phase: 'idle',
    error: null,
  });

  const videoAssetId = React.useMemo(() => {
    return videoMap[consonant] ?? null;
  }, [consonant]);

  const videoRef = React.useRef(null);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="พยัญชนะภาษาไทย" />

        <View style={styles.card}>
          <Text style={styles.cardLetter}>{consonant}</Text>

          <View
            style={[
              styles.mediaBox,
              videoAssetId ? styles.mediaBoxVideo : styles.mediaBoxPlaceholder,
            ]}
          >
            {videoAssetId ? (
              <>
                <Video
                  ref={videoRef}
                  style={styles.video}
                  source={videoAssetId}
                  useNativeControls
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  onLoadStart={() =>
                    setVideoDebug({ phase: 'load_start', error: null })
                  }
                  onLoad={() =>
                    setVideoDebug({ phase: 'loaded', error: null })
                  }
                  onReadyForDisplay={() =>
                    setVideoDebug({ phase: 'ready', error: null })
                  }
                  onError={(e) =>
                    setVideoDebug({
                      phase: 'error',
                      error: String(e?.message ?? e),
                    })
                  }
                />

                <View pointerEvents="none" style={styles.videoDebugOverlay}>
                  <Text style={styles.videoDebugText}>
                    {videoDebug.error
                      ? `Video error: ${videoDebug.error}`
                      : `Video phase: ${videoDebug.phase}`}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Ionicons name="image-outline" size={56} color="#9ca3af" />
                <Text style={styles.placeholderText}>
                  ยังไม่มีวิดีโอภาษามือ
                </Text>
              </>
            )}
          </View>

          <Pressable
            onPress={() => navigation?.navigate('ThaiConsonantQuiz')}
            style={({ pressed }) => [styles.quizButton, pressed && styles.quizButtonPressed]}
          >
            <Text style={styles.quizButtonText}>แบบฝึกหัด</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f7f5f5ff' },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 8 },
  card: {
    marginTop: 14,
    width: '100%',
    height: '60%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#111827',
    backgroundColor: '#ffffff',
    padding: 14,
  },
  cardLetter: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  mediaBox: {
    height: '85%',
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
  },
  mediaBoxPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mediaBoxVideo: {
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  videoDebugOverlay: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  videoDebugText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  placeholderText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
  },
  quizButton: {
    marginTop: 12,
    alignSelf: 'center',
    backgroundColor: '#0e6665',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    minWidth: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  quizButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});
