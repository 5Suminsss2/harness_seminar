import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/ui/Button';
import { LogOutIcon } from '../../components/ui/Icon';
import '../ticket-create/ticket-create.css';
import '../ticket-preview/ticket-preview.css';
import './settings.css';

export function SettingsView() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/');
    } finally {
      setDeleting(false);
    }
  }

  if (!user) {
    return (
      <div className="container stack settings-view">
        <p>설정을 보려면 로그인이 필요합니다.</p>
        <Button variant="primary" onClick={() => navigate('/login')}>
          로그인
        </Button>
      </div>
    );
  }

  return (
    <div className="container stack settings-view">
      <h2>설정</h2>

      <section className="card stack">
        <h3>회원 정보</h3>
        <dl className="analysis-result">
          <div>
            <dt>이름</dt>
            <dd>{user.name ?? '설정 안 함'}</dd>
          </div>
          <div>
            <dt>이메일</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </section>

      <section className="card stack">
        <h3>생성 기록 관리</h3>
        <p>생성한 티켓은 보관함에서 확인하고 개별 삭제할 수 있습니다.</p>
        <Button variant="secondary" onClick={() => navigate('/archive')}>
          보관함으로 이동
        </Button>
      </section>

      <section className="card stack">
        <h3>계정</h3>
        <Button
          variant="ghost"
          icon={<LogOutIcon size="sm" />}
          onClick={() => void handleSignOut()}
        >
          로그아웃
        </Button>
      </section>

      <section className="card stack settings-view__danger">
        <h3>탈퇴</h3>
        <p>탈퇴하면 저장된 모든 티켓과 계정 정보가 삭제되며 되돌릴 수 없습니다.</p>
        {confirmingDelete ? (
          <div className="ticket-actions">
            <Button variant="ghost" onClick={() => setConfirmingDelete(false)}>
              취소
            </Button>
            <Button variant="danger" disabled={deleting} onClick={() => void handleDeleteAccount()}>
              {deleting ? '탈퇴 처리 중...' : '탈퇴 확인'}
            </Button>
          </div>
        ) : (
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            회원 탈퇴
          </Button>
        )}
      </section>
    </div>
  );
}
