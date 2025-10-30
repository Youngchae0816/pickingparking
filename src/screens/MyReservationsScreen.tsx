import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../lib/api';

type MyReservation = {
  reservationId: number;
  parkingLot: { name: string; address?: string };
  vehicle: { licensePlate: string };
  startTime: string; endTime: string;
  amount?: number;
};

const format = (iso: string) => {
  const d = new Date(iso);
  const p = (n:number)=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function MyReservationsScreen() {
  const [list, setList] = useState<MyReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<number|null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<MyReservation[]>('/api/reservations/my');
      setList(res.data || []);
    } catch { Alert.alert('오류','예약 목록을 불러오지 못했습니다.'); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); }, []);

  const cancel = async (reservationId: number) => {
    setWorkingId(reservationId);
    try {
      await api.delete(`/api/reservations/${reservationId}`);
      setList(prev => prev.filter(r=>r.reservationId!==reservationId));
      Alert.alert('완료','예약이 취소되었습니다.');
    } catch { Alert.alert('오류','예약 취소에 실패했습니다.'); }
    finally { setWorkingId(null); }
  };

  if (loading) return (<View style={s.center}><ActivityIndicator/><Text style={{marginTop:8}}>불러오는 중…</Text></View>);

  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={list}
      keyExtractor={(it)=>String(it.reservationId)}
      ListEmptyComponent={<Text style={{ color:'#6B7280' }}>예약이 없습니다.</Text>}
      renderItem={({ item }) => (
        <View style={s.card}>
          <Text style={s.title}>{item.parkingLot?.name ?? '주차장'}</Text>
          {!!item.parkingLot?.address && <Text style={s.sub}>{item.parkingLot.address}</Text>}
          <View style={s.line}><Text style={s.k}>예약 번호</Text><Text style={s.v}>{item.reservationId}</Text></View>
          <View style={s.line}><Text style={s.k}>차량 번호</Text><Text style={s.v}>{item.vehicle?.licensePlate}</Text></View>
          <View style={s.line}><Text style={s.k}>이용 시간</Text><Text style={s.v}>{format(item.startTime)} ~ {format(item.endTime)}</Text></View>
          {!!item.amount && <View style={s.line}><Text style={[s.k,{fontWeight:'700'}]}>결제 금액</Text><Text style={[s.v,{fontWeight:'800'}]}>{item.amount.toLocaleString()}원</Text></View>}
          <TouchableOpacity style={[s.cancelBtn, workingId===item.reservationId && {opacity:0.6}]} onPress={()=>cancel(item.reservationId)} disabled={workingId===item.reservationId}>
            <Text style={s.cancelTxt}>예약 취소</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  center:{flex:1,alignItems:'center',justifyContent:'center'},
  card:{backgroundColor:'#fff',borderRadius:16,padding:16,borderWidth:1,borderColor:'#E9EBEF',marginBottom:12},
  title:{fontSize:18,fontWeight:'800',marginBottom:8}, sub:{color:'#6B7280',marginBottom:12},
  line:{flexDirection:'row',justifyContent:'space-between',marginTop:6},
  k:{color:'#6B7280'}, v:{fontWeight:'600'},
  cancelBtn:{marginTop:16,borderWidth:1,borderColor:'#111827',borderRadius:12,paddingVertical:12,alignItems:'center'},
  cancelTxt:{fontWeight:'700',color:'#111827'},
});
