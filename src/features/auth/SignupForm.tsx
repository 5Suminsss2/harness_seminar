import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { AuthError } from '../../lib/backend/types';
import { TextInput } from '../../components/ui/TextInput';
import { Button } from '../../components/ui/Button';
import './auth.css';

const PASSWORD_MIN_LENGTH = 8;

export function SignupForm() {
  const navigate = useNavigate();
  const signUp = useAuthStore((s) => s.signUp);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`비밀번호는 최소 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { migratedCount } = await signUp(email, password, name || undefined);
      navigate('/archive', { state: { migratedCount } });
    } catch (err) {
      setError(err instanceof AuthError ? err.message : '회원가입에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="stack auth-form" onSubmit={handleSubmit}>
      <h2>회원가입</h2>
      <TextInput label="이름 (선택)" value={name} onChange={(e) => setName(e.target.value)} />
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
        autoComplete="new-password"
        hint={error ? undefined : `최소 ${PASSWORD_MIN_LENGTH}자 이상`}
        error={error ?? undefined}
      />
      <Button type="submit" variant="primary" full disabled={submitting}>
        {submitting ? '가입 중...' : '회원가입'}
      </Button>
      <p className="auth-form__footer">
        이미 계정이 있으신가요? <Link to="/login">로그인</Link>
      </p>
    </form>
  );
}
