import { ArchiveList } from '../features/archive/ArchiveList';

export function ArchivePage() {
  return (
    <div className="container stack">
      <h1>보관함</h1>
      <ArchiveList />
    </div>
  );
}
