import { Search } from "lucide-react";

export function InventoryToolbar({ searchText, statusFilter, onSearchChange, onStatusFilterChange }) {
  return (
    <section className="table-toolbar">
      <div className="search-box">
        <Search size={18} />
        <input type="search" value={searchText} onChange={(event) => onSearchChange(event.target.value)} />
      </div>
      <label>
        Trạng thái
        <select value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)}>
          <option value="all">Tất cả</option>
          <option value="ok">Ổn định</option>
          <option value="low">Sắp hết</option>
          <option value="out">Hết hàng</option>
        </select>
      </label>
    </section>
  );
}
