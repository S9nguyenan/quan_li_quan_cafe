import { X } from "lucide-react";
import { formatNumber } from "./inventoryHelpers.js";

export function StockTransactionPanel({
  ingredient,
  form,
  saving,
  onClose,
  onSubmit,
  onFormChange
}) {
  const isImport = form.type === "import";

  return (
    <div className="side-panel-backdrop">
      <form className="table-form-panel" onSubmit={onSubmit}>
        <div className="panel-header">
          <div>
            <span>{isImport ? "Nhập thêm nguyên liệu" : "Điều chỉnh tồn kho"}</span>
            <h2>{ingredient?.name}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {ingredient ? (
          <div className="inventory-current-stock">
            <span>Tồn kho hiện tại</span>
            <strong>
              {formatNumber(ingredient.stock)} {ingredient.unit}
            </strong>
          </div>
        ) : null}

        <div className="form-grid">
          {!isImport ? (
            <label>
              Kiểu điều chỉnh
              <select
                value={form.direction}
                onChange={(event) => onFormChange({ direction: event.target.value })}
              >
                <option value="increase">Tăng tồn kho</option>
                <option value="decrease">Giảm tồn kho</option>
              </select>
            </label>
          ) : null}
          <label>
            Số lượng
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.quantity}
              onChange={(event) => onFormChange({ quantity: event.target.value })}
              required
            />
          </label>
          <label>
            Ghi chú
            <textarea
              rows={3}
              value={form.note}
              onChange={(event) => onFormChange({ note: event.target.value })}
            />
          </label>
        </div>

        <div className="form-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Hủy
          </button>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Đang lưu" : isImport ? "Xác nhận nhập kho" : "Xác nhận điều chỉnh"}
          </button>
        </div>
      </form>
    </div>
  );
}
