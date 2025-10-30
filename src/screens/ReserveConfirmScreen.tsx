import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { api } from '../lib/api'; // 네가 쓰는 axios 인스턴스

type Props = {
  navigation: any;
  route: {
    params: {
      lotId: string;
      lotName: string;
      startAt: string;   // "YYYY-MM-DD HH:mm"
      minutes: number;   // 이용 시간(분)
      endAt: string;     // "YYYY-MM-DD HH:mm"
      estimatedPay: number; // 예상 결제 금액(원)
      carPlate?: string; // 선택/입력된 차량번호(없으면 '미선택')
      seatNo?: string;   // 선택 좌석/주차면
    };
  };
};

const PAY_METHODS = [
  { key: 'card', label: '신용/체크카드' },
  { key: 'easy', label: '간편결제(카카오/네이버 등)' },
  { key: 'onsite', label: '현장결제' },
];

export default function ReserveConfirmScreen({ navigation, route }: Props) {
  const p = route.params;
  const [method, setMethod] = useState<'card' | 'easy' | 'onsite'>('card');
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  const rows = useMemo(
    () => [
      ['주차장', p.lotName || '-'],
      ['이용 시작', p.startAt],
      ['이용 시간', `${p.minutes}분`],
      ['종료 예상', p.endAt],
      ['차량번호', p.carPlate || '미선택'],
      ['좌석(주차면)', p.seatNo || '미선택'],
    ],
    [p]
  );

  const canPay = agree && !loading;

  const handlePay = async () => {
    if (!agree) return;

    try {
      setLoading(true);

      // 1) 예약 생성(백엔드 연동)
      const payload = {
        lotId: p.lotId,
        startAt: p.startAt,
        minutes: p.minutes,
        carPlate: p.carPlate ?? null,
        seatNo: p.seatNo ?? null,
        payMethod: method,
        estimatedPay: p.estimatedPay,
      };

      // 실제 API 경로는 서버에 맞춰 변경
      const { data } = await api.post('/api/reservations', payload);

      // 2) 결제(모의) 처리: 현장결제면 바로 완료, 그 외는 성공 처리로 넘김
      // 필요하면 결제 모듈 붙이면 됨
      navigation.replace('ReserveDone', {
        reservationId: data?.id ?? 'temp',
        ...p,
        method,
      });
    } catch (e: any) {
      Alert.alert('예약 실패', e?.response?.data?.message || '예약 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={s.container}>
        {/* 헤더 */}
        <Text style={s.title}>예약 확인</Text>

        {/* 요약 카드 */}
        <View style={s.card}>
          {rows.map(([k, v]) => (
            <View key={k} style={s.row}>
              <Text style={s.key}>{k}</Text>
              <Text style={s.val}>{v}</Text>
            </View>
          ))}

          <View style={[s.row, { marginTop: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 }]}>
            <Text style={[s.key, { fontWeight: '700' }]}>결제 금액</Text>
            <Text style={[s.val, { fontWeight: '800' }]}>{p.estimatedPay.toLocaleString()}원</Text>
          </View>
        </View>

        {/* 결제 수단 */}
        <Text style={s.sectionTitle}>결제 수단</Text>
        <View style={s.card}>
          {PAY_METHODS.map(m => {
            const selected = method === (m.key as any);
            return (
              <TouchableOpacity
                key={m.key}
                style={[s.method, selected && s.methodSel]}
                onPress={() => setMethod(m.key as any)}
                activeOpacity={0.9}
              >
                <View style={[s.radio, selected && s.radioSel]} />
                <Text style={s.methodLabel}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 약관 동의 */}
        <TouchableOpacity
          onPress={() => setAgree(a => !a)}
          style={[s.card, s.agreeBox]}
          activeOpacity={0.9}
        >
          <View style={[s.checkbox, agree && s.checkboxSel]} />
          <Text style={s.agreeText}>
            (필수) 예약/취소 규정 및 개인정보 수집·이용에 동의합니다.
          </Text>
        </TouchableOpacity>

        {/* 버튼 */}
        <TouchableOpacity
          disabled={!canPay}
          onPress={handlePay}
          style={[s.payBtn, !canPay && { opacity: 0.5 }]}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator />
          ) : (
            <Text style={s.payBtnText}>
              {method === 'onsite' ? '현장결제로 예약하기' : '결제하고 예약 완료'}
            </Text>
          )}
        </TouchableOpacity>

        {/* 보조 */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.secondaryBtn}>
          <Text style={s.secondaryText}>수정하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { fontSize: 20, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 8 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  key: { fontSize: 14, color: '#666' },
  val: { fontSize: 14, color: '#111', fontWeight: '600' },

  method: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 8,
  },
  methodSel: { borderColor: '#111' },
  methodLabel: { marginLeft: 10, fontSize: 15, fontWeight: '600' },
  radio: {
    width: 18, height: 18, borderRadius: 9,
    borderWidth: 2, borderColor: '#aaa',
  },
  radioSel: { borderColor: '#111', backgroundColor: '#111' },

  agreeBox: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 18, height: 18, borderRadius: 4,
    borderWidth: 2, borderColor: '#aaa',
  },
  checkboxSel: { borderColor: '#111', backgroundColor: '#111' },
  agreeText: { flex: 1, fontSize: 13, color: '#333' },

  payBtn: {
    backgroundColor: '#111',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  payBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  secondaryBtn: { alignItems: 'center', paddingVertical: 8 },
  secondaryText: { color: '#666' },
});
