import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Alert, SafeAreaView, View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { api } from '../lib/api';

// 카카오 키
const KAKAO_JS_KEY = '70517cba5069a9c6cea5f37ba87f4cb5';
const KAKAO_REST_KEY = 'ca6016089afb5965e2bc5186e96ef19f';

// 초기 중심(수원)
const INITIAL_CENTER = { lat: 37.26, lng: 127.0 };

type Lot = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  pricePer30?: number;
  backendLotId?: number;
  availableSpaces?: number;
};

// 거리(km)
const distKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const la1 = toRad(a.lat);
  const la2 = toRad(b.lat);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
};

// 안정적인 카카오 맵 HTML (autoload=false + 메시지 큐)
const makeHtml = (jsKey: string) => `
<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body,#map{height:100%;margin:0;padding:0}</style>
</head>
<body>
<div id="map"></div>
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false"></script>
<script>
  var map, markers = [];
  var ready = false;
  var queue = [];
  function _init(center){
    map = new kakao.maps.Map(document.getElementById('map'), {
      center: new kakao.maps.LatLng(center.lat, center.lng),
      level: 6
    });
  }
  function clear(){ markers.forEach(m => m.setMap(null)); markers=[]; }
  function setLots(lots, selectedId){
    if(!map) return;
    clear();
    if(!lots) return;
    var bounds = new kakao.maps.LatLngBounds();
    lots.forEach(l => {
      var pos = new kakao.maps.LatLng(l.lat, l.lng);
      var m = new kakao.maps.Marker({ position: pos, map: map });
      if(l.id===selectedId) m.setZIndex(9999);
      kakao.maps.event.addListener(m, 'click', function(){
        window.ReactNativeWebView.postMessage(JSON.stringify({type:'marker_click', id:l.id}));
      });
      markers.push(m);
      bounds.extend(pos);
    });
    if(lots.length>0) map.setBounds(bounds);
  }
  function focus(lot){
    if(!map || !lot) return;
    map.panTo(new kakao.maps.LatLng(lot.lat, lot.lng));
  }
  function handleMsg(data){
    var msg={}; try{ msg = JSON.parse(data); }catch(e){}
    if(!ready){ queue.push(msg); return; }
    if(msg.type==='init') _init(msg.center);
    if(msg.type==='setLots') setLots(msg.lots, msg.selectedId);
    if(msg.type==='focus') focus(msg.lot);
  }
  window.addEventListener('message', function(e){ handleMsg(e.data); });
  document.addEventListener('message', function(e){ handleMsg(e.data); });
  kakao.maps.load(function(){
    ready = true;
    _init({lat:37.26,lng:127.0});
    queue.forEach(function(m){ handleMsg(JSON.stringify(m)); });
    queue = [];
  });
</script>
</body>
</html>
`;

export default function SearchScreen() {
  // ❗ 타입 의존성 제거 (흰 화면 방지)
  const navigation = useNavigation<any>();
  const webRef = useRef<WebView>(null);

  const [query, setQuery] = useState('');
  const [list, setList] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingAvail, setFetchingAvail] = useState(false);

  // ✅ 선택 객체로 추적 (버튼 안 눌림 방지)
  const [selectedLot, setSelectedLot] = useState<Lot | null>(null);

  // WebView 로드 후 init 세팅
  const onLoaded = useCallback(() => {
    webRef.current?.postMessage(JSON.stringify({ type: 'init', center: INITIAL_CENTER }));
    webRef.current?.postMessage(JSON.stringify({ type: 'setLots', lots: list, selectedId: selectedLot?.id ?? null }));
  }, [list, selectedLot]);

  // 검색 디바운스
  useEffect(() => {
    const t = setTimeout(() => {
      if (query.trim().length > 0) doSearch(query.trim());
      else {
        setList([]);
        setSelectedLot(null);
        webRef.current?.postMessage(JSON.stringify({ type: 'setLots', lots: [], selectedId: null }));
      }
    }, 450);
    return () => clearTimeout(t);
  }, [query]);

  // 카카오 키워드 검색
  async function doSearch(keyword: string) {
    try {
      setLoading(true);
      const url =
        'https://dapi.kakao.com/v2/local/search/keyword.json?query=' +
        encodeURIComponent(keyword) +
        `&x=${INITIAL_CENTER.lng}&y=${INITIAL_CENTER.lat}&radius=10000&size=10`;

      const res = await fetch(url, { headers: { Authorization: 'KakaoAK ' + KAKAO_REST_KEY } });
      const txt = await res.text();
      if (!res.ok) { Alert.alert('검색 오류', `HTTP ${res.status}\n${txt}`); return; }
      const json = JSON.parse(txt);
      const docs: any[] = json?.documents || [];

      const rows: Lot[] = docs.map((d, idx) => {
        const lat = parseFloat(d.y);
        const lng = parseFloat(d.x);
        return {
          id: 'k' + idx + '_' + d.id,
          name: d.place_name,
          lat,
          lng,
          distanceKm: Number(distKm(INITIAL_CENTER, { lat, lng }).toFixed(1)),
          pricePer30: 1200,
        };
      });

      setList(rows);
      setSelectedLot(null);
      webRef.current?.postMessage(JSON.stringify({ type: 'setLots', lots: rows, selectedId: null }));
    } catch (e) {
      Alert.alert('검색 오류', '네트워크 오류 또는 응답 파싱 오류가 발생했어요.');
    } finally {
      setLoading(false);
    }
  }

  // 선택 + 빈자리 조회
  const focusOn = async (lot: Lot) => {
    setSelectedLot(lot);
    webRef.current?.postMessage(JSON.stringify({ type: 'focus', lot }));
    try {
      setFetchingAvail(true);
      const resp = await api.get('/api/parking-lots', { params: { latitude: lot.lat, longitude: lot.lng } });
      const lots: Array<{ lotId: number; name: string; availableSpaces?: number; pricePer30?: number; lat?:number; lng?:number; distance?:number; }> = resp.data || [];
      if (lots.length) {
        const chosen = lots
          .map(x => ({
            ...x,
            _d: typeof x.distance === 'number'
              ? x.distance
              : (x.lat && x.lng ? Math.hypot((x.lat - lot.lat), (x.lng - lot.lng)) : Number.POSITIVE_INFINITY),
          }))
          .sort((a,b)=>a._d - b._d)[0];

        setList(prev => prev.map(it => it.id === lot.id
          ? { ...it, backendLotId: chosen.lotId, availableSpaces: chosen.availableSpaces, pricePer30: chosen.pricePer30 ?? it.pricePer30 }
          : it));
        setSelectedLot(prev => prev && prev.id === lot.id
          ? { ...prev, backendLotId: chosen.lotId, availableSpaces: chosen.availableSpaces, pricePer30: chosen.pricePer30 ?? prev.pricePer30 }
          : prev);
      }
    } catch {}
    finally { setFetchingAvail(false); }
  };

  // WebView → RN
  const onMsg = (e: any) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (msg.type === 'marker_click' && msg.id) {
        const lot = list.find(x => x.id === msg.id);
        if (lot) focusOn(lot);
      }
    } catch {}
  };

  // 예약하기
  const onReserve = async () => {
    if (!selectedLot) {
      Alert.alert('알림', '예약할 주차장을 선택해 주세요.');
      return;
    }
    try {
      const resp = await api.get('/api/parking-lots', {
        params: { latitude: selectedLot.lat, longitude: selectedLot.lng },
      });
      const lots: Array<{ lotId: number; name: string; pricePer30?: number; lat?:number; lng?:number; distance?:number; }> = resp.data || [];
      if (!lots.length) { Alert.alert('안내', '주변에 예약 가능한 주차장이 없습니다.'); return; }

      const chosen = lots
        .map(x => ({
          ...x,
          _d: typeof x.distance === 'number'
            ? x.distance
            : (x.lat && x.lng ? Math.hypot((x.lat - selectedLot.lat), (x.lng - selectedLot.lng)) : Number.POSITIVE_INFINITY),
        }))
        .sort((a,b)=>a._d - b._d)[0];

      const lotId = chosen.lotId;
      const lotName = chosen.name || selectedLot.name;
      const pricePer30 = chosen.pricePer30 ?? selectedLot.pricePer30;

      // ❗ 타입 구애 없이 이동 (흰 화면 방지)
      navigation.navigate('Reserve', { lotId, lotName, pricePer30 });
    } catch {
      Alert.alert('오류', '주변 주차장 조회에 실패했습니다.');
    }
  };

  // 리스트/선택 변경 시 마커 갱신
  useEffect(() => {
    webRef.current?.postMessage(JSON.stringify({ type: 'setLots', lots: list, selectedId: selectedLot?.id ?? null }));
  }, [list, selectedLot]);

  const renderItem = ({ item }: { item: Lot }) => {
    const active = selectedLot?.id === item.id;
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => focusOn(item)}
        style={[styles.card, active && styles.cardActive]}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          {typeof item.availableSpaces === 'number' && (
            <View style={[styles.badge, item.availableSpaces > 0 ? styles.badgeGreen : styles.badgeGray]}>
              <Text style={styles.badgeTxt}>빈자리 {item.availableSpaces}</Text>
            </View>
          )}
        </View>
        <Text style={styles.cardSub}>
          {item.distanceKm}km · {item.pricePer30?.toLocaleString()}원/30분
        </Text>
        {active && fetchingAvail && <Text style={{ marginTop: 6, color: '#9CA3AF' }}>빈자리 현황 확인 중…</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.wrap}>
        {/* 검색창 */}
        <View style={styles.searchBar}>
          <Text style={styles.searchEmoji}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="지역,주차장 검색"
            placeholderTextColor="#9aa0a6"
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>

        {/* 지도 */}
        <View style={styles.mapBox}>
          <WebView
            ref={webRef}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            source={{ html: makeHtml(KAKAO_JS_KEY) }}
            onLoadEnd={onLoaded}
            onMessage={onMsg}
          />
        </View>

        {/* 리스트 */}
        {query === '' ? (
          <View style={styles.noResult}><Text style={{ color: '#777' }}>검색어를 입력해 주세요</Text></View>
        ) : list.length === 0 ? (
          <View style={styles.noResult}><Text style={{ color: '#777' }}>검색 결과가 없습니다.</Text></View>
        ) : (
          <FlatList
            data={list}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 120 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* 하단 예약 버튼 */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.reserveBtn, !selectedLot && styles.reserveBtnDisabled]}
          onPress={onReserve}
          disabled={!selectedLot}
        >
          <Text style={[styles.reserveTxt, !selectedLot && { color: '#a3a3a3' }]}>예약하기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const shadow =
  Platform.OS === 'ios'
    ? { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }
    : { elevation: 3 };

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: '#fff' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6e6e6',
    paddingHorizontal: 12,
    height: 54,
    marginBottom: 14,
    backgroundColor: '#fff',
    ...shadow,
  },
  searchEmoji: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 8 },
  mapBox: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#eee',
    marginBottom: 16,
  },
  noResult: {
    height: 80,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eeeeee',
    paddingVertical: 18,
    paddingHorizontal: 16,
    ...shadow,
  },
  cardActive: { borderColor: '#111', borderWidth: 1.5 },
  cardTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  cardSub: { color: '#666' },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  badgeGreen: { backgroundColor: '#DCFCE7' },
  badgeGray: { backgroundColor: '#E5E7EB' },
  badgeTxt: { fontSize: 12, fontWeight: '700', color: '#111' },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: '#fff',
  },
  reserveBtn: {
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  reserveBtnDisabled: {
    borderColor: '#d9d9d9',
    backgroundColor: '#fafafa',
  },
  reserveTxt: { fontSize: 18, fontWeight: '900', color: '#111' },
});
