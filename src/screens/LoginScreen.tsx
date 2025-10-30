// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import Button from '../components/Button';
import TextField from '../components/TextField';
import { AuthAPI, getAxiosErrorMessage } from '../lib/api';
import { useAuth } from '../store/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert('로그인', '이메일/비밀번호를 입력하세요');
      return;
    }
    setLoading(true);
    try {
      const emailN = email.trim();

      // ✅ axios 응답: { data: { token?: string, accessToken?: string, jwt?: string } }
      const res = await AuthAPI.login(emailN, password);
      console.log('[LOGIN_RES]', res.status, res.data);

      // ✅ 토큰 키 방어적으로 추출
      const token =
        res?.data?.token ??
        res?.data?.accessToken ??
        res?.data?.jwt ??
        null;

      if (!token || typeof token !== 'string') {
        throw new Error('서버에서 토큰을 받지 못했습니다.');
      }

      await signIn(token);               // AsyncStorage 저장 + 컨텍스트 반영
      navigation.replace('Search');      // 네 라우트 이름에 맞게 변경
    } catch (e: any) {
      console.log('[LOGIN_ERR]', e?.response?.status, e?.response?.data, e?.message);
      Alert.alert('로그인 실패', getAxiosErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>로그인</Text>

      <TextField
        label="이메일"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <TextField
        label="비밀번호"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button title="로그인" onPress={onSubmit} disabled={loading} loading={loading} />

      <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
        회원가입 하러가기
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
  },
  link: {
    marginTop: 16,
    textAlign: 'center',
    color: '#007aff',
    textDecorationLine: 'underline',
  },
});
