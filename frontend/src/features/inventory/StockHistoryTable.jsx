import { formatDateTime, formatNumber, getTransactionTypeLabel } from "./inventoryHelpers.js";

export function StockHistoryTable({ transactions }) {
  return (
    <section className="panel-section inventory-history-section">
      <div className="section-heading-row">
        <div>
          <h2>Lịch sử kho</h2>
          <p>Theo dõi các lần nhập kho và điều chỉnh tồn kho gần đây.</p>
        </div>
        <span>{transactions.length} giao dịch</span>
      </div>

      {transactions.length === 0 ? (
        <div className="data-loading">Chưa có giao dịch kho.</div>
      ) : (
        <div className="inventory-history-table">
          <div className="inventory-history-head">
            <span>Thời gian</span>
            <span>Nguyên liệu</span>
            <span>Loại</span>
            <span>Số lượng</span>
            <span>Tồn sau</span>
            <span>Người thực hiện</span>
            <span>Ghi chú</span>
          </div>
          {transactions.map((transaction) => (
            <div className="inventory-history-row" key={transaction.id}>
              <span>{formatDateTime(transaction.createdAt)}</span>
              <strong>{transaction.ingredientName}</strong>
              <span>{getTransactionTypeLabel(transaction.type)}</span>
              <strong>
                {transaction.quantity > 0 ? "+" : ""}
                {formatNumber(transaction.quantity)} {transaction.unit}
              </strong>
              <span>
                {formatNumber(transaction.afterStock)} {transaction.unit}
              </span>
              <span>{transaction.userName}</span>
              <span>{transaction.note || "-"}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
