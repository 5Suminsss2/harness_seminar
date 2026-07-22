import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { AuthError } from '../../lib/backend/types';
import { TextInput } from '../../components/ui/TextInput';
import { Button } from '../../components/ui/Button';
import './auth.css';

export function LoginForm() {
  const navigate = useNavigate();
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email, password);
      navigate('/archive');
    } catch (err) {
      setError(err instanceof AuthError ? err.message : '로그인에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="stack auth-form" onSubmit={handleSubmit}>
      <h2>로그인</h2>
      <TextInput
        label="이메일"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      <TextInput
        label="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
        error={error ?? undefined}
      />
      <Button type="submit" variant="primary" full disabled={submitting}>
        {submitting ? '로그인 중...' : '로그인'}
      </Button>
      <p className="auth-form__footer">
        계정이 없으신가요? <Link to="/signup">회원가입</Link>
      </p>
    </form>
  );
}
