import React from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';

type Props = {
  navigation: any;
  route: {
    params: {
      reservationId: string;
      lotName: string;
      startAt: string;
      endAt: string;
      minutes: number;
      estimatedPay: number;
      method: 'card' | 'easy' | 'onsite';
      carPlate?: string;
      seatNo?: string;
    };
  };
};

export default function ReserveDoneScreen({ navigation, route }: Props) {
  const p = route.params;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={s.wrap}>
        <Text style={s.title}>예약 완료 🎉</Text>
        <Text style={s.sub}>예약번호 {p.reservationId}</Text>

        <View style={s.card}>
          <Row k="주차장" v={p.lotName} />
          <Row k="이용 시간" v={`${p.startAt} ~ ${p.endAt} (${p.minutes}분)`} />
          <Row k="차량번호" v={p.carPlate || '미선택'} />
          <Row k="좌석(주차면)" v={p.seatNo || '미선택'} />
          <Row k="결제 수단" v={p.method === 'onsite' ? '현장결제' : '온라인 결제'} />
          <Row k="결제 금액" v={`${p.estimatedPay.toLocaleString()}원`} bold />
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('MyPage')}
          style={s.primaryBtn}
          activeOpacity={0.9}
        >
          <Text style={s.primaryText}>내 예약으로 가기</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={s.secondaryBtn}
        >
          <Text style={s.secondaryText}>홈으로</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={s.row}>
      <Text style={s.key}>{k}</Text>
      <Text style={[s.val, bold && { fontWeight: '800' }]}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: '900' },
  sub: { color: '#666' },
  card: {
    borderWidth: 1, borderColor: '#eee',
    borderRadius: 16, padding: 16, gap: 12, backgroundColor: '#fff',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  key: { color: '#666' },
  val: { color: '#111', fontWeight: '600' },

  primaryBtn: { backgroundColor: '#111', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 8 },
  secondaryText: { color: '#666' },
});
