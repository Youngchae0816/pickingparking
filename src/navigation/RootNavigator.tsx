import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// === Screens ===
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import ReserveScreen from '../screens/ReserveScreen';
import ReserveConfirmScreen from '../screens/ReserveConfirmScreen';
import ReservationDoneScreen from '../screens/ReservationDoneScreen';
import MyReservationsScreen from '../screens/MyReservationsScreen';
import MyPageScreen from '../screens/MyPageScreen';
import EntryCertIntroScreen from '../screens/EntryCertIntroScreen';
import EntryCertScreen from '../screens/EntryCertScreen';
import ChargingStationScreen from '../screens/ChargingStationScreen';   // ✅ 단수
import Mapwebview from '../screens/Mapwebview';                         // (쓰면 유지)
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import LogoutScreen from '../screens/LogoutScreen';
import Placeholder from '../screens/Placeholder';                       // (임시 화면 쓰면 유지)

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Home">
        {/* 홈 */}
        <Stack.Screen name="Home" component={HomeScreen} />

        {/* 검색/예약 */}
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Reserve" component={ReserveScreen} />
        <Stack.Screen name="ReserveConfirm" component={ReserveConfirmScreen} />
        <Stack.Screen name="ReservationDone" component={ReservationDoneScreen} />

        {/* 내정보 */}
        <Stack.Screen name="MyReservations" component={MyReservationsScreen} />
        <Stack.Screen name="MyPage" component={MyPageScreen} />

        {/* 입차 인증 */}
        <Stack.Screen name="EntryCertIntro" component={EntryCertIntroScreen} />
        <Stack.Screen name="EntryCert" component={EntryCertScreen} />

        {/* 충전소 / 지도 */}
        <Stack.Screen name="ChargingStation" component={ChargingStationScreen} /> {/* ← 여기 이름 맞춰 연결 */}
        <Stack.Screen name="Mapwebview" component={Mapwebview} />

        {/* 인증/로그아웃 */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Logout" component={LogoutScreen} />

        {/* (옵션) 추후 제공 플레이스홀더 */}
        <Stack.Screen name="Placeholder" component={Placeholder} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
