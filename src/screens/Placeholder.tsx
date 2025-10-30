import React from 'react';
import { View, Text } from 'react-native';

// 모든 보조 화면을 임시로 이 컴포넌트 하나로 처리
export default function PlaceholderScreen({ route }: any) {
  const title = route?.params?.title ?? '준비 중';
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 22, fontWeight: '700' }}>{title}</Text>
      <Text style={{ marginTop: 8, color: '#666' }}>화면만 있는 상태 (API 미연동)</Text>
    </View>
  );
}