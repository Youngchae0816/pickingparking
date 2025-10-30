import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { clearToken } from '../lib/authStorage'; // 프로젝트에 이미 있음
import { api } from '../lib/api';

type Nav = any;

export default function LogoutScreen() {
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setLoading(true);
      await clearToken();
      // 혹시 남아있을 수 있는 헤더 제거
      if (api?.defaults?.headers) {
        // @ts-ignore
        delete api.defaults.headers.Authorization;
      }
      // 네비게이션 스택 전체 초기화 → AuthStack(로그인/회원가입)으로
      navigation.reset({
        index: 0,
        routes: [{ name: 'AuthStack' }],
      });
    } catch (e) {
      Alert.alert('오류', '로그아웃 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={s.wrap}>
        <Text style={s.title}>로그아웃</Text>
        <Text style={s.desc}>정말 로그아웃하시겠어요?</Text>

        <TouchableOpacity
          style={[s.btn, s.btnDanger]}
          onPress={handleLogout}
          disabled={loading}
          activeOpacity={0.9}
        >
          {loading ? <ActivityIndicator /> : <Text style={s.btnDangerText}>로그아웃</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.btn, s.btnGhost]}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={s.btnGhostText}>취소</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, padding: 20, gap: 16 },
  title: { fontSize: 22, fontWeight: '900' },
  desc: { color: '#666' },
  btn: { paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  btnDanger: { backgroundColor: '#111' },
  btnDangerText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  btnGhost: { borderWidth: 1, borderColor: '#E5E7EB' },
  btnGhostText: { color: '#111', fontWeight: '700' },
});
