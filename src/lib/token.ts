import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'auth_token';

// 선택: 메모리 캐시로 I/O 줄이기
let memoryToken: string | null | undefined = undefined;

/** 토큰 저장 */
export async function setToken(token: string) {
  try {
    memoryToken = token;
    await AsyncStorage.setItem(KEY, token);
  } catch {
    // noop
  }
}

/** 토큰 조회 (메모리 캐시 → 스토리지 순) */
export async function getToken(): Promise<string | null> {
  try {
    if (memoryToken !== undefined) return memoryToken ?? null;
    const t = await AsyncStorage.getItem(KEY);
    memoryToken = t ?? null;
    return memoryToken;
  } catch {
    return null;
  }
}

/** 토큰 삭제 (로그아웃) */
export async function clearToken() {
  try {
    memoryToken = null;
    await AsyncStorage.removeItem(KEY);
  } catch {
    // noop
  }
}
