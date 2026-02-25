import React from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, ResizeMode } from 'expo-av';
import BackProfileHeader from '../components/BackProfileHeader';
import { videoMap } from './ThaiConsonantDetailScreen';

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestions(count) {
  const letters = Object.keys(videoMap);
  const pool = shuffle(letters);
  const selected = pool.slice(0, Math.min(count, pool.length));

  const questions = selected.map((correct) => {
    const others = shuffle(letters.filter((l) => l !== correct)).slice(0, 3);
    const choices = shuffle([correct, ...others]);
    return {
      correct,
      video: videoMap[correct],
      choices,
    };
  });

  while (questions.length < count) {
    const correct = letters[Math.floor(Math.random() * letters.length)];
    const others = shuffle(letters.filter((l) => l !== correct)).slice(0, 3);
    const choices = shuffle([correct, ...others]);
    questions.push({ correct, video: videoMap[correct], choices });
  }

  return questions;
}

export default function ThaiConsonantQuizScreen({ navigation }) {
  const [seed, setSeed] = React.useState(0);

  const questions = React.useMemo(() => buildQuestions(15), [seed]);
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState([]);

  React.useEffect(() => {
    setIndex(0);
    setAnswers([]);
  }, [seed]);

  const total = questions.length;
  const isDone = index >= total;

  const wrongItems = React.useMemo(() => {
    return answers.filter((a) => a.selected !== a.correct);
  }, [answers]);

  const score = total - wrongItems.length;

  const onSelect = (selected) => {
    const q = questions[index];
    if (!q) {
      return;
    }

    const next = [...answers, { number: index + 1, correct: q.correct, selected }];
    setAnswers(next);
    setIndex((v) => v + 1);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <BackProfileHeader navigation={navigation} title="แบบฝึกหัดพยัญชนะไทย" />

        {!isDone ? (
          <>
            <Text style={styles.progressText}>ข้อ {index + 1} / {total}</Text>

            <View style={styles.card}>
              <View style={styles.mediaBox}>
                <Video
                  key={`q-${seed}-${index}`}
                  style={styles.video}
                  source={questions[index]?.video}
                  useNativeControls
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                />
              </View>

              <View style={styles.choicesGrid}>
                {questions[index]?.choices?.map((choice) => (
                  <Pressable
                    key={choice}
                    onPress={() => onSelect(choice)}
                    style={({ pressed }) => [styles.choiceButton, pressed && styles.choicePressed]}
                  >
                    <Text style={styles.choiceText}>{choice}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        ) : (
          <ScrollView contentContainerStyle={styles.resultContent}>
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>ผลคะแนน</Text>
              <Text style={styles.scoreText}>{score} / {total}</Text>

              <Text style={styles.resultSubTitle}>ข้อที่ตอบผิด</Text>

              {wrongItems.length === 0 ? (
                <Text style={styles.allCorrectText}>ถูกทุกข้อ</Text>
              ) : (
                wrongItems.map((w) => (
                  <View key={`${w.number}-${w.correct}`} style={styles.wrongRow}>
                    <Text style={styles.wrongNumber}>ข้อ {w.number}</Text>
                    <Text style={styles.wrongDetail}>ตอบ: {w.selected} | เฉลย: {w.correct}</Text>
                  </View>
                ))
              )}

              <View style={styles.resultActions}>
                <Pressable
                  onPress={() => setSeed((v) => v + 1)}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
                >
                  <Text style={styles.primaryButtonText}>เริ่มใหม่</Text>
                </Pressable>

                <Pressable
                  onPress={() => navigation?.goBack()}
                  style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
                >
                  <Text style={styles.secondaryButtonText}>กลับ</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        )}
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
  progressText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  card: {
    marginTop: 12,
    width: '100%',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#111827',
    backgroundColor: '#ffffff',
    padding: 14,
  },
  mediaBox: {
    height: 340,
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  choicesGrid: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  choiceButton: {
    width: '48%',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  choiceText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },
  resultContent: {
    paddingTop: 14,
    paddingBottom: 22,
  },
  resultCard: {
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#111827',
    backgroundColor: '#ffffff',
    padding: 14,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
  },
  scoreText: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '900',
    color: '#0e6665',
  },
  resultSubTitle: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
  },
  allCorrectText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
  },
  wrongRow: {
    marginTop: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#fee2e2',
    backgroundColor: '#fff1f2',
    borderRadius: 14,
  },
  wrongNumber: {
    fontSize: 13,
    fontWeight: '900',
    color: '#991b1b',
  },
  wrongDetail: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  resultActions: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#0e6665',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  secondaryButtonText: {
    color: '#111827',
    fontWeight: '900',
    fontSize: 14,
  },
});
