import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <div className="container">
      <EmptyState
        title="페이지를 찾을 수 없어요"
        description="주소를 다시 확인해 주세요."
        action={
          <Link to="/" className="btn btn--secondary">
            홈으로
          </Link>
        }
      />
    </div>
  );
}
