import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import WebView from 'react-native-webview';
import axios from 'axios';
import { KAKAO_JS_KEY, KAKAO_REST_KEY } from '../config/kakao';

type Place = {
  id: string;
  place_name: string;
  x: string; // lng
  y: string; // lat
  distance?: string; // meters (카카오 Local에 x,y 주면 들어옴)
  address_name?: string;
};

const DEFAULT_CENTER = { lat: 37.5665, lng: 126.9780 }; // 서울시청
const DEFAULT_RADIUS = 20000; // 20km

export default function ChargingStationsScreen() {
  const webRef = useRef<WebView>(null);

  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [query, setQuery] = useState('전기차 충전소');
  const [tab, setTab] = useState<'all' | 'charging'>('all');
  const [loading, setLoading] = useState(false);
  const [places, setPlaces] = useState<Place[]>([]);

  // 데모: 임의 상태 부여
  const placesWithStatus = useMemo(() => {
    return places.map((p, idx) => ({
      ...p,
      status: idx % 3 === 0 ? 'CHARGING' : 'IDLE', // CHARGING/IDLE 임의
      speed: (idx % 2 === 0 ? '급속' : '완속'),
    }));
  }, [places]);

  const filtered = useMemo(() => {
    if (tab === 'all') return placesWithStatus;
    return placesWithStatus.filter(p => p.status === 'CHARGING');
  }, [tab, placesWithStatus]);

  const search = async () => {
    try {
      setLoading(true);
      const url = 'https://dapi.kakao.com/v2/local/search/keyword.json';
      const { data } = await axios.get(url, {
        headers: { Authorization: `KakaoAK ${KAKAO_REST_KEY}` },
        params: {
          query,
          x: center.lng,
          y: center.lat,
          radius: DEFAULT_RADIUS,
          sort: 'distance',
          size: 15,
        },
      });
      const docs: Place[] = data?.documents ?? [];
      setPlaces(docs);
      // 지도에 마커 보내기
      postToMap({ type: 'SET_PLACES', payload: docs });
    } catch (e) {
      console.warn('kakao search error', e);
    } finally {
      setLoading(false);
    }
  };

  const postToMap = (msg: any) => {
    webRef.current?.postMessage(JSON.stringify(msg));
  };

  const onSelectPlace = (p: Place) => {
    postToMap({
      type: 'FOCUS_MARKER',
      payload: { lat: Number(p.y), lng: Number(p.x), id: p.id },
    });
  };

  useEffect(() => {
    // 초기 검색
    search();
  }, []);

  // WebView에 넣을 HTML (Kakao Maps JS)
  const html = `
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
  />
  <style>
    html, body, #map { margin:0; padding:0; width:100%; height:100%; }
    .label {background:#111;color:#fff;padding:4px 8px;border-radius:12px;font-size:12px;white-space:nowrap;}
  </style>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&libraries=clusterer,services"></script>
</head>
<body>
  <div id="map"></div>
  <script>
    (function(){
      const center = new kakao.maps.LatLng(${center.lat}, ${center.lng});
      const map = new kakao.maps.Map(document.getElementById('map'), {
        center, level: 5
      });

      const markers = {};
      const infowindows = {};

      function clearInfos(){
        Object.values(infowindows).forEach(iw => iw.close());
      }

      function addPlace(p){
        const pos = new kakao.maps.LatLng(Number(p.y), Number(p.x));
        const m = new kakao.maps.Marker({ position: pos });
        m.setMap(map);
        markers[p.id] = m;

        const iw = new kakao.maps.InfoWindow({
          content: '<div class="label">'+ p.place_name +'</div>'
        });
        infowindows[p.id] = iw;

        kakao.maps.event.addListener(m, 'click', function(){
          clearInfos();
          iw.open(map, m);
        });
      }

      function fitBoundsFor(list){
        if(!list || list.length === 0) return;
        const bounds = new kakao.maps.LatLngBounds();
        list.forEach(p => bounds.extend(new kakao.maps.LatLng(Number(p.y), Number(p.x))));
        map.setBounds(bounds);
      }

      // RN -> Web 메시지
      document.addEventListener('message', function(e){
        try{
          const msg = JSON.parse(e.data);
          if(msg.type === 'SET_PLACES'){
            // 기존 마커 제거
            Object.values(markers).forEach(m => m.setMap(null));
            Object.keys(markers).forEach(k => delete markers[k]);
            Object.keys(infowindows).forEach(k => delete infowindows[k]);

            const list = msg.payload || [];
            list.forEach(addPlace);
            fitBoundsFor(list);
          } else if(msg.type === 'FOCUS_MARKER'){
            const { lat, lng, id } = msg.payload;
            const pos = new kakao.maps.LatLng(lat, lng);
            map.panTo(pos);
            if(markers[id]){
              clearInfos();
              const iw = infowindows[id];
              if(iw) iw.open(map, markers[id]);
            }
          }
        }catch(err){/* ignore */}
      });
    })();
  </script>
</body>
</html>
`.trim();

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={S.item} onPress={() => onSelectPlace(item)}>
      <Text style={S.title}>⚡ {item.place_name}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Text style={S.sub}>
          {item.distance ? (Number(item.distance)/1000).toFixed(1) + 'km' : ''}
          {' '}
          {item.speed} {item.status === 'CHARGING' ? '충전중' : '대기'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* 헤더 */}
        <View style={S.header}>
          <TouchableOpacity onPress={() => (window as any).history?.back ? null : null}
            style={S.backBtn} />
          <Text style={S.headerTitle}>충전소</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* 검색창 */}
        <View style={S.searchBox}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="지역·충전소명 검색"
            returnKeyType="search"
            onSubmitEditing={search}
            style={S.searchInput}
          />
          <TouchableOpacity onPress={search} style={S.searchBtn}>
            <Text style={{ color:'#fff', fontWeight:'800' }}>검색</Text>
          </TouchableOpacity>
        </View>

        {/* 탭 */}
        <View style={S.tabs}>
          <TouchableOpacity onPress={() => setTab('all')} style={[S.tab, tab==='all' && S.tabActive]}>
            <Text style={[S.tabText, tab==='all' && S.tabTextActive]}>전체</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTab('charging')} style={[S.tab, tab==='charging' && S.tabActive]}>
            <Text style={[S.tabText, tab==='charging' && S.tabTextActive]}>충전중</Text>
          </TouchableOpacity>
        </View>

        {/* 지도 */}
        <View style={{ flex: 1 }}>
          <WebView
            ref={webRef}
            originWhitelist={['*']}
            source={{ html }}
            onMessage={() => {}}
          />
          {/* 하단 리스트 */}
          <View style={S.sheet}>
            {loading ? (
              <View style={{ padding: 16 }}><ActivityIndicator /></View>
            ) : (
              <FlatList
                data={filtered}
                keyExtractor={(it) => it.id}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:16 },
  backBtn: { width:24, height:24, borderRadius:12, backgroundColor:'#e9ecef' },
  headerTitle: { fontSize:18, fontWeight:'800' },
  searchBox: { flexDirection:'row', alignItems:'center', gap:8, paddingHorizontal:16, paddingBottom:8 },
  searchInput: {
    flex:1, borderWidth:1, borderColor:'#E5E7EB', borderRadius:12,
    paddingHorizontal:12, paddingVertical:10, backgroundColor:'#FAFAFA'
  },
  searchBtn: { paddingHorizontal:12, paddingVertical:10, backgroundColor:'#111', borderRadius:12 },
  tabs: { flexDirection:'row', gap:8, paddingHorizontal:16, paddingBottom:8 },
  tab: { flex:1, paddingVertical:10, alignItems:'center', borderBottomWidth:2, borderBottomColor:'transparent' },
  tabActive: { borderBottomColor:'#111' },
  tabText: { color:'#666', fontWeight:'600' },
  tabTextActive: { color:'#111' },
  sheet: {
    position:'absolute', left:0, right:0, bottom:0,
    backgroundColor:'#fff', borderTopLeftRadius:16, borderTopRightRadius:16,
    borderWidth:1, borderColor:'#eee', maxHeight: 320
  },
  item: {
    backgroundColor:'#fff', borderWidth:1, borderColor:'#eee',
    borderRadius:12, padding:12,
  },
  title: { fontSize:16, fontWeight:'800' },
  sub: { color:'#666', marginTop:4 },
});
