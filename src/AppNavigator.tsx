// src/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import SearchScreen from './screens/SearchScreen';
import ReserveScreen from './screens/ReserveScreen';
import ReservationDoneScreen from './screens/ReservationDoneScreen';
import MyReservationsScreen from './screens/MyReservationsScreen';

import { navigationRef } from './navigation/rootNavigation'; // ✅ 추가

export type RootStackParamList = {
  Tabs: undefined;
  Reserve: { lotId: number; lotName: string; pricePer30?: number };
  ReservationDone: {
    reservationId: number | string; lotName: string; startAt: string; endAt: string; plate: string; amount?: number;
  };
  MyReservations: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function Tabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="SearchTab" component={SearchScreen} options={{ title: '주차장 검색/예약' }} />
      {/* 다른 탭 있으면 추가 */}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    // ✅ ref 연결 (앱 전체에서 단 1개만 존재)
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator>
        <RootStack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <RootStack.Screen name="Reserve" component={ReserveScreen} options={{ title: '예약하기' }} />
        <RootStack.Screen name="ReservationDone" component={ReservationDoneScreen} options={{ title: '예약 완료' }} />
        <RootStack.Screen name="MyReservations" component={MyReservationsScreen} options={{ title: '내 예약' }} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
