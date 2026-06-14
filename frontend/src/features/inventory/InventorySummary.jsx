export function InventorySummary({ summary }) {
  return (
    <section className="table-summary-grid">
      <div className="table-summary-item">
        <span>Tổng nguyên liệu</span>
        <strong>{summary.total}</strong>
      </div>
      <div className="table-summary-item">
        <span>Ổn định</span>
        <strong>{summary.ok}</strong>
      </div>
      <div className="table-summary-item">
        <span>Sắp hết</span>
        <strong>{summary.low}</strong>
      </div>
      <div className="table-summary-item">
        <span>Hết hàng</span>
        <strong>{summary.out}</strong>
      </div>
    </section>
  );
}
