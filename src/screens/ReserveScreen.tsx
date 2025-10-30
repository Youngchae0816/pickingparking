import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  Modal,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../lib/api';

// SearchScreen → navigation.navigate('Reserve', { lotId, lotName, pricePer30 })
type RouteParams = { lotId: number; lotName: string; pricePer30?: number };

const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
const fmt = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addMin = (d: Date, m: number) => new Date(d.getTime() + m * 60000);
const ceil30 = (m: number) => Math.ceil(m / 30);

export default function ReserveScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { lotId, lotName, pricePer30 = 1200 } = (route?.params || {}) as RouteParams;

  // 시간
  const [startStr, setStartStr] = useState(fmt(new Date()));
  const [durationMin, setDurationMin] = useState(60);

  // 좌석(주차면)
  const [spaces, setSpaces] = useState<Array<{ spaceId: number; spaceNumber: string; status: string }>>([]);
  const [spaceModal, setSpaceModal] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<{ spaceId: number; spaceNumber: string } | null>(null);

  // 차량(이 화면에선 등록 안 함 → EntryAuth에서 처리)
  const [vehicle, setVehicle] = useState<{ vehicleId: number; licensePlate: string } | null>(null);

  // 파생값
  const startDate = useMemo(() => {
    const [d, t] = startStr.split(' ');
    const [y, mo, da] = (d || '').split('-').map(Number);
    const [hh, mm] = (t || '').split(':').map(Number);
    const nd = new Date();
    nd.setFullYear(y || nd.getFullYear(), (mo || 1) - 1, da || nd.getDate());
    nd.setHours(hh || nd.getHours(), mm || nd.getMinutes(), 0, 0);
    return nd;
  }, [startStr]);

  const endDate = useMemo(() => addMin(startDate, durationMin), [startDate, durationMin]);
  const estimate = useMemo(() => ceil30(durationMin) * pricePer30, [durationMin, pricePer30]);

  // 좌석 목록 로드
  useEffect(() => {
    const load = async () => {
      try {
        const r = await api.get(`/api/parking-lots/${lotId}`);
        setSpaces(r?.data?.spaces || []);
      } catch {
        // 실패해도 화면 유지
      }
    };
    if (lotId) load();
  }, [lotId]);

  // 좌석 선택 모달
  const openSeatPicker = () => {
    if (!spaces.length) {
      Alert.alert('안내', '현재 빈 좌석이 없습니다.');
      return;
    }
    setSpaceModal(true);
  };

  // ✅ 입차 인증 화면으로 이동 (+ spaceId 함께 전달)
  const goEntryAuth = () => {
    if (!selectedSpace) {
      Alert.alert('안내', '좌석(주차면)을 먼저 선택해 주세요.');
      return;
    }
    navigation.navigate('EntryAuth', {
      from: 'Reserve',
      lotId,
      lotName,
      spaceId: selectedSpace.spaceId, // 중요!
    });
  };

  // 예약 실행
  const onReserve = async () => {
    if (!selectedSpace) return Alert.alert('안내', '좌석(주차면)을 선택해 주세요.');
    if (!vehicle) return Alert.alert('안내', '차량 번호가 필요합니다. "입차 인증하러 가기"에서 등록해 주세요.');

    try {
      await api.post('/api/reservations', {
        spaceId: selectedSpace.spaceId,
        vehicleId: vehicle.vehicleId,
        startTime: new Date(startDate).toISOString(),
        endTime: new Date(endDate).toISOString(),
      });
      Alert.alert('성공', '예약이 완료되었습니다.');
      // 필요 시 완료 화면으로 이동: navigation.navigate('ReservationDone', {...})
    } catch (e: any) {
      Alert.alert('오류', e?.response?.data?.message || '예약에 실패했습니다.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
        {/* 요약 */}
        <View style={styles.card}>
          <Text style={{ fontSize: 18, fontWeight: '900' }}>{lotName || '주차장'}</Text>
          <Text style={{ marginTop: 6, color: '#6b7280' }}>30분 {pricePer30.toLocaleString()}원</Text>
        </View>

        {/* 이용 시간 */}
        <View style={styles.card}>
          <Text style={styles.ttl}>이용 시간</Text>

          <Text style={styles.label}>시작 (YYYY-MM-DD HH:mm)</Text>
          <TextInput
            value={startStr}
            onChangeText={setStartStr}
            placeholder="YYYY-MM-DD HH:mm"
            style={styles.input}
          />

          <Text style={[styles.label, { marginTop: 14 }]}>이용 시간(분)</Text>
          <TextInput
            value={String(durationMin)}
            keyboardType="number-pad"
            onChangeText={(t) => setDurationMin(Math.max(30, parseInt(t || '0', 10)))}
            style={styles.input}
          />

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            {[30, 60, 90, 120, 180].map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.chip, durationMin === m && styles.chipA]}
                onPress={() => setDurationMin(m)}
              >
                <Text style={[styles.chipT, durationMin === m && styles.chipTA]}>{m}분</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: '#6b7280' }}>종료 예상</Text>
            <Text style={{ fontWeight: '800' }}>{fmt(endDate)}</Text>
          </View>
        </View>

        {/* 차량 */}
        <View style={styles.card}>
          <Text style={styles.ttl}>차량 선택</Text>
          {vehicle ? (
            <View style={styles.row}>
              <Text style={styles.k}>차량 번호</Text>
              <Text style={styles.v}>{vehicle.licensePlate}</Text>
            </View>
          ) : (
            <Text style={styles.muted}>등록된 차량이 없습니다.</Text>
          )}

          <TouchableOpacity style={styles.primary} onPress={goEntryAuth}>
            <Text style={styles.primaryTxt}>입차 인증하러 가기</Text>
          </TouchableOpacity>
        </View>

        {/* 좌석 */}
        <View style={styles.card}>
          <Text style={styles.ttl}>좌석(주차면) 선택</Text>

          {selectedSpace ? (
            <View style={styles.row}>
              <Text style={styles.k}>선택 좌석</Text>
              <Text style={styles.v}>{selectedSpace.spaceNumber}</Text>
            </View>
          ) : (
            <Text style={styles.muted}>현재 빈 좌석이 없습니다.</Text>
          )}

          <TouchableOpacity
            style={[styles.input, { alignItems: 'center', justifyContent: 'center' }]}
            onPress={openSeatPicker}
          >
            <Text style={{ fontWeight: '700' }}>좌석 선택</Text>
          </TouchableOpacity>
        </View>

        {/* 금액 */}
        <View style={styles.card}>
          <Text style={styles.ttl}>예상 결제 금액</Text>
          <View style={{ marginTop: 8, alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 22, fontWeight: '900' }}>{estimate.toLocaleString()}원</Text>
            <Text style={{ marginTop: 6, color: '#9ca3af' }}>＊ 30분 단위 과금(올림)</Text>
          </View>
        </View>
      </ScrollView>

      {/* 하단 버튼 */}
      <View style={styles.bottom}>
        <TouchableOpacity style={styles.reserveBtn} onPress={onReserve}>
          <Text style={styles.reserveTxt}>예약하기</Text>
        </TouchableOpacity>
      </View>

      {/* 좌석 모달 */}
      <Modal visible={spaceModal} transparent animationType="fade" onRequestClose={() => setSpaceModal(false)}>
        <View style={styles.dim}>
          <View style={styles.box}>
            <Text style={{ fontSize: 18, fontWeight: '800', marginBottom: 10 }}>좌석 선택</Text>
            <FlatList
              data={spaces.filter((s) => s.status === 'AVAILABLE')}
              keyExtractor={(it) => String(it.spaceId)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.seatItem}
                  onPress={() => {
                    setSelectedSpace({ spaceId: item.spaceId, spaceNumber: item.spaceNumber });
                    setSpaceModal(false);
                  }}
                >
                  <Text style={{ fontWeight: '700' }}>{item.spaceNumber}</Text>
                  <Text style={{ color: '#10b981', fontWeight: '800' }}>AVAILABLE</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={{ color: '#9ca3af' }}>선택 가능한 좌석이 없습니다.</Text>}
            />
            <TouchableOpacity style={[styles.primary, { marginTop: 12 }]} onPress={() => setSpaceModal(false)}>
              <Text style={styles.primaryTxt}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const shadow =
  Platform.OS === 'ios'
    ? { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }
    : { elevation: 3 };

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 14, padding: 16, backgroundColor: '#fff', marginBottom: 14, ...shadow },
  ttl: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  label: { color: '#6b7280', marginBottom: 6 },
  input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 14, backgroundColor: '#fff' },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: '#e5e7eb', paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  chipA: { backgroundColor: '#111', borderColor: '#111' },
  chipT: { color: '#111', fontWeight: '800' },
  chipTA: { color: '#fff' },
  muted: { color: '#9ca3af', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  k: { color: '#6b7280' },
  v: { fontWeight: '800' },

  primary: { height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', marginTop: 10 },
  primaryTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: '#fff' },
  reserveBtn: { height: 56, borderRadius: 14, borderWidth: 2, borderColor: '#111', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' },
  reserveTxt: { fontSize: 18, fontWeight: '900', color: '#fff' },

  dim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: { width: '100%', maxWidth: 420, maxHeight: '70%', backgroundColor: '#fff', borderRadius: 14, padding: 16 },
  seatItem: { paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
});
