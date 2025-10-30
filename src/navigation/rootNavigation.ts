// src/navigation/rootNavigation.ts
import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '../AppNavigator'; // 경로는 네 구조에 맞게 조정

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function go<Name extends keyof RootStackParamList>(
  name: Name,
  params: RootStackParamList[Name]
) {
  if (navigationRef.isReady()) {
    // 타입 경고 회피용 any 캐스팅
    navigationRef.navigate(name as any, params as any);
  } else {
    console.log('[nav] not ready yet');
  }
}
