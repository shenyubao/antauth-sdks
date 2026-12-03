import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Select } from "./controls";

/** Consistent list paging. Empty lists have no navigation controls. */
export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange, busy = false }: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  busy?: boolean;
}) {
  if (!total) return null;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return <nav className="ui-pagination" aria-label="列表分页">
    <span role="status">共 {total} 项</span>
    {onPageSizeChange && <Select density="compact" aria-label="每页数量" value={pageSize} disabled={busy}
      onChange={(event) => onPageSizeChange(Number(event.target.value))}>
      {[...new Set([15, 30, 50, 100, pageSize])].sort((a, b) => a - b).map((size) =>
        <option key={size} value={size}>每页 {size} 项</option>)}
    </Select>}
    <Button type="button" density="compact" aria-label="上一页" title="上一页" disabled={busy || page <= 1}
      onClick={() => onPageChange(page - 1)}><ChevronLeft size={15} /></Button>
    <span aria-live="polite">{page} / {pages}</span>
    <Button type="button" density="compact" aria-label="下一页" title="下一页" disabled={busy || page >= pages}
      onClick={() => onPageChange(page + 1)}><ChevronRight size={15} /></Button>
  </nav>;
}
