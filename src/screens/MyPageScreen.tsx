import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';

export default function MyPageScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* 상단 카드: 내 예약 */}
      <View style={styles.card}>
        <Text style={styles.section}>내 예약</Text>
        <Text style={styles.desc}>예약 내역을 확인/취소할 수 있어요.</Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#111827' }]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('MyReservations')}
        >
          <Text style={[styles.buttonText, { color: '#fff' }]}>예약 내역 보기</Text>
        </TouchableOpacity>
      </View>

      {/* 상단 카드: 내 차(차 등록하기) */}
      <View style={styles.card}>
        <Text style={styles.section}>내 차</Text>
        <Text style={styles.desc}>차량을 등록/입차 인증할 수 있어요.</Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#fff', borderColor: '#111', borderWidth: 1.5 }]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('EntryCertIntro')}
        >
          <Text style={[styles.buttonText, { color: '#111' }]}>차 등록하기(입차 인증)</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fff', padding: 20, gap: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  section: { fontSize: 17, fontWeight: '800', marginBottom: 8 },
  desc: { color: '#6B7280', marginBottom: 12 },
  button: { borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '700' },
});
