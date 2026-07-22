import { useArchiveUiStore } from '../../stores/archiveUiStore';
import { useWorkTypeStore } from '../../stores/workTypeStore';
import { Select } from '../../components/ui/Select';
import type { SortOrder } from '../../types/ticket';

export function ArchiveFilters() {
  const workTypes = useWorkTypeStore((s) => s.workTypes);
  const filterWorkTypeId = useArchiveUiStore((s) => s.filterWorkTypeId);
  const setFilter = useArchiveUiStore((s) => s.setFilter);
  const sortOrder = useArchiveUiStore((s) => s.sortOrder);
  const setSort = useArchiveUiStore((s) => s.setSort);

  return (
    <div className="archive-toolbar">
      <Select
        label="작품 유형"
        value={filterWorkTypeId}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">전체</option>
        {workTypes.map((type) => (
          <option key={type.id} value={type.id}>
            {type.label}
          </option>
        ))}
      </Select>
      <Select
        label="정렬"
        value={sortOrder}
        onChange={(e) => setSort(e.target.value as SortOrder)}
      >
        <option value="newest">최신순</option>
        <option value="oldest">오래된순</option>
        <option value="title">제목순</option>
      </Select>
    </div>
  );
}
