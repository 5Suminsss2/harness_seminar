import { useEffect, useState } from 'react';
import { App } from './App';
import { useAuthStore } from './stores/authStore';
import { seedExampleTicketsIfNeeded } from './lib/backend/seed';
import { LoadingState } from './components/ui/LoadingState';

export function Root() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([seedExampleTicketsIfNeeded(), useAuthStore.getState().hydrate()]).finally(() =>
      setReady(true),
    );
  }, []);

  if (!ready) {
    return (
      <div className="container">
        <LoadingState label="오리지널 티켓 생성기를 준비하고 있어요..." />
      </div>
    );
  }

  return <App />;
}
