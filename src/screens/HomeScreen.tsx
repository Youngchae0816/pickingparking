import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>홈</Text>
        <Text style={styles.subtitle}>원하는 기능을 선택하세요</Text>

        {/* 상단 주요 기능 3개 */}
        <View style={styles.boxGroup}>
          <View style={styles.boxRow}>
            <TouchableOpacity
              style={styles.menuBox}
              onPress={() => navigation.navigate('Search')}
            >
              <Text style={styles.menuTitle}>주차장{'\n'}검색/예약</Text>
              <Text style={styles.menuIcon}>🔍</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuBox}
              onPress={() => navigation.navigate('MyPage')}
            >
              <Text style={styles.menuTitle}>마이페이지</Text>
              <Text style={styles.menuIcon}>📅</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.boxRow}>
            <TouchableOpacity
              style={styles.menuBox}
              onPress={() => navigation.navigate('EntryAuth')}
            >
              <Text style={styles.menuTitle}>입차 인증</Text>
              <Text style={styles.menuIcon}>🚗</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuBox}
              onPress={() => navigation.navigate('ChargeStation')}
            >
              <Text style={styles.menuTitle}>충전소</Text>
              <Text style={styles.menuIcon}>🔌</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 하단 두 개 */}
        <View style={styles.bottomRow}>
          <TouchableOpacity style={styles.bottomBtn}>
            <Text style={styles.bottomIcon}>⚡</Text>
            <Text style={styles.bottomText}>결제</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomBtn}>
            <Text style={styles.bottomIcon}>⭐</Text>
            <Text style={styles.bottomText}>즐겨찾기</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: '900', marginVertical: 10 },
  subtitle: { color: '#777', marginBottom: 20 },
  boxGroup: { width: '100%', alignItems: 'center' },
  boxRow: { flexDirection: 'row', justifyContent: 'center' },
  menuBox: {
    width: 150,
    height: 140,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 8,
    backgroundColor: '#fff',
  },
  menuTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center', marginBottom: 10 },
  menuIcon: { fontSize: 30 },
  bottomRow: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30,
  },
  bottomBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
  },
  bottomIcon: { fontSize: 32 },
  bottomText: { fontSize: 14, fontWeight: '600', marginTop: 4 },
});
