import axios from 'axios';
import { getToken, clearToken } from './token';
import { DeviceEventEmitter } from 'react-native';

// ✅ 에뮬레이터에서는 반드시 10.0.2.2 사용 (로컬 서버 연결용)
export const api = axios.create({
  baseURL: 'http://10.0.2.2:8081', // ← 여기 절대 http://localhost 쓰면 안 됨!
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

// ✅ POST 기본 Content-Type 설정
api.defaults.headers.post['Content-Type'] = 'application/json; charset=utf-8';

// ✅ 요청 인터셉터 (모든 API 요청에 토큰 자동 첨부)
api.interceptors.request.use(async (config) => {
  const url = config.url ?? '';

  // 로그인/회원가입 요청에는 토큰 붙이지 않음
  const isAuthCall = /\/api\/users\/(login|signup)\/?$/.test(url);

  if (!isAuthCall) {
    const token = await getToken();
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  }

  // ✅ 콘솔에서 요청 확인 로그 (디버깅용)
  console.log('[REQ]', (config.method || 'GET').toUpperCase(), url, {
    hasAuth: !!config.headers?.Authorization,
    data: config.data,
  });

  return config;
});

// ✅ 응답 인터셉터 (토큰 만료 시 자동 로그아웃 처리)
api.interceptors.response.use(
  (response) => response, // 정상 응답 그대로 반환
  async (error) => {
    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      console.warn('🔒 인증 만료됨, 로그인으로 리다이렉트합니다.');

      // 토큰 제거
      await clearToken();

      // 앱 전체에 "로그인 필요" 이벤트 송신 → App.tsx에서 AuthGate가 듣고 Login으로 이동
      DeviceEventEmitter.emit('AUTH_REQUIRED');
    }

    // 콘솔에도 에러 표시 (디버깅용)
    console.error('[API ERROR]', {
      url: error?.config?.url,
      status,
      message: error?.message,
    });

    throw error;
  }
);
