import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/HomeScreen';
import SearchScreen from './src/SearchScreen';
import ReserveScreen from './src/ReserveScreen';
import EntryCertScreen from './src/EntryCertScreen';
import MyPageScreen from './src/MyPageScreen'; // 있으면 유지, 없으면 주석처리
import { getToken } from './lib/token';

// 👉 실제 로그인 화면 컴포넌트(import 경로 맞춰 주세요)
import LoginScreen from './screens/LoginScreen';

type RootStackParamList = {
  AuthGate: undefined;
  Login: undefined;
  Home: undefined;
  Search: undefined;
  Reserve: { lotId: number; lotName: string; pricePer30?: number } | undefined;
  EntryAuth: { spaceId?: number; lotId?: number; lotName?: string } | undefined;
  MyPage: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// 토큰 검사 후 적절한 화면으로 리다이렉트
function AuthGate({ navigation }: any) {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const token = await getToken();
      if (!mounted) return;
      navigation.reset({
        index: 0,
        routes: [{ name: token ? 'Home' : 'Login' }],
      });
      setChecking(false);
    };
    check();

    // 401/403 시 글로벌 이벤트 수신 → 로그인으로
    const sub = DeviceEventEmitter.addListener('AUTH_REQUIRED', () => {
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, [navigation]);

  if (checking) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return null;
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="AuthGate"
        screenOptions={{ headerTitleAlign: 'center' }}
      >
        <Stack.Screen
          name="AuthGate"
          component={AuthGate}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: '로그인' }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: '홈' }} />
        <Stack.Screen name="Search" component={SearchScreen} options={{ title: '주차장 검색/예약' }} />
        <Stack.Screen name="Reserve" component={ReserveScreen} options={{ title: '예약하기' }} />
        <Stack.Screen name="EntryAuth" component={EntryCertScreen} options={{ title: '입차 인증하기' }} />
        {/* 있으면 사용 */}
        <Stack.Screen name="MyPage" component={MyPageScreen as any} options={{ title: '마이페이지' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
