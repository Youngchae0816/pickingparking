// src/screens/EntryCertScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  Alert, Keyboard, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TextInput, View, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../lib/api';

/**
 * POST /api/parking-logs/check-entry
 * body: { spaceId: number, licensePlate: string }
 * 성공: { status: "ALLOWED", message?: string }
 * 실패: { status: "DENIED",  message?: string }
 */

type RouteParams = {
  spaceId?: number;  // Reserve에서 넘겨받음
  from?: string;
  lotId?: number;
  lotName?: string;
};

export default function EntryCertScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { spaceId } = (route?.params || {}) as RouteParams;

  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);

  const onSubmit = useCallback(async () => {
    Keyboard.dismiss();
    setTouched(true);

    const licensePlate = plate.trim();
    if (!licensePlate) return;

    if (!spaceId) {
      Alert.alert('안내', '좌석(주차면) 정보가 없습니다. 예약 화면에서 좌석을 먼저 선택해 주세요.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/api/parking-logs/check-entry', {
        spaceId,               // ✅ 필수로 전송
        licensePlate,
      });

      const status = res?.data?.status;
      const message = res?.data?.message || '';

      if (status === 'ALLOWED') {
        Alert.alert('입차 인증', message || '입차가 허용되었습니다.', [
          { text: '확인', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('입차 인증', message || '입차가 거부되었습니다.');
      }
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.statusText ||
        e?.message ||
        '서버 통신에 실패했습니다.';
      Alert.alert('오류', msg);
    } finally {
      setLoading(false);
    }
  }, [plate, navigation, spaceId]);

  return (
    <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        {/* 상단 */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={{ fontSize: 18 }}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>입차 인증하기</Text>
          <View style={{ width: 24 }} />
        </View>

        <Text style={styles.subText}>차량 번호를 확인하고 입차 인증을 진행하세요</Text>

        {/* 번호 입력 */}
        <View style={styles.inputCard}>
          <TextInput
            value={plate}
            onChangeText={setPlate}
            placeholder="예) 12가3456"
            placeholderTextColor="#9CA3AF"
            style={styles.bigInput}
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            onFocus={() => setTouched(true)}
            onSubmitEditing={onSubmit}
          />
        </View>

        {!!touched && !plate.trim() && (
          <Text style={styles.helperErr}>차량 번호를 입력해주세요</Text>
        )}

        {/* 버튼 */}
        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.ctaBtn, (!plate.trim() || loading) && { opacity: 0.6 }]}
          onPress={onSubmit}
          disabled={!plate.trim() || loading}
        >
          {loading ? <ActivityIndicator color="#111" /> : <Text style={styles.ctaTxt}>입차 인증하기</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  backBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#EFF1F5' },
  headerTitle: { fontSize: 20, fontWeight: '900' },
  subText: { textAlign: 'center', color: '#6B7280', marginTop: 6, marginBottom: 18 },
  inputCard: { borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 8 },
  bigInput: { fontSize: 44, fontWeight: '800', textAlign: 'center', paddingVertical: Platform.select({ ios: 10, android: 6 }), color: '#111' },
  helperErr: { marginTop: 10, color: '#EF4444', textAlign: 'center', fontWeight: '600' },
  ctaBtn: { marginTop: 28, height: 54, borderRadius: 12, borderWidth: 1, borderColor: '#111', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  ctaTxt: { fontSize: 16, fontWeight: '800', color: '#111' },
});
