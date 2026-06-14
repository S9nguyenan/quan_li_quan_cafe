const filterOptions = [
  { value: "today", label: "Hôm nay" },
  { value: "last7", label: "7 ngày gần nhất" },
  { value: "month", label: "Tháng này" }
];

export function DashboardFilters({ filters, onPresetChange, onDateChange }) {
  return (
    <section className="dashboard-filters">
      <div className="filter-tabs" role="group" aria-label="Bộ lọc thời gian">
        {filterOptions.map((option) => (
          <button
            className={filters.preset === option.value ? "filter-tab active" : "filter-tab"}
            type="button"
            key={option.value}
            onClick={() => onPresetChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="date-range-filter">
        <label>
          Từ ngày
          <input
            type="date"
            value={filters.from}
            onChange={(event) => onDateChange("from", event.target.value)}
          />
        </label>
        <label>
          Đến ngày
          <input
            type="date"
            value={filters.to}
            onChange={(event) => onDateChange("to", event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
