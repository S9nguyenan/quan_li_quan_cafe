import { X } from "lucide-react";
import { unitOptions } from "./inventoryHelpers.js";

export function IngredientFormPanel({
  editingIngredient,
  form,
  saving,
  onClose,
  onSubmit,
  onFormChange
}) {
  return (
    <div className="side-panel-backdrop">
      <form className="table-form-panel" onSubmit={onSubmit}>
        <div className="panel-header">
          <div>
            <span>{editingIngredient ? "Cập nhật nguyên liệu" : "Nguyên liệu mới"}</span>
            <h2>{editingIngredient ? editingIngredient.name : "Thêm nguyên liệu"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="form-grid">
          <label>
            Tên nguyên liệu
            <input
              type="text"
              value={form.name}
              onChange={(event) => onFormChange({ name: event.target.value })}
              required
            />
          </label>
          <label>
            Đơn vị tính
            <select
              value={form.unit}
              onChange={(event) => onFormChange({ unit: event.target.value })}
              required
            >
              {unitOptions.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
          {!editingIngredient ? (
            <label>
              Tồn kho ban đầu
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.stock}
                onChange={(event) => onFormChange({ stock: event.target.value })}
                required
              />
            </label>
          ) : null}
          <label>
            Mức cảnh báo
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.minStock}
              onChange={(event) => onFormChange({ minStock: event.target.value })}
              required
            />
          </label>
        </div>

        <div className="form-note">
          Muốn thay đổi tồn kho, hãy dùng Nhập kho hoặc Điều chỉnh để hệ thống lưu lịch sử.
        </div>

        <div className="form-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Hủy
          </button>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Đang lưu" : "Lưu nguyên liệu"}
          </button>
        </div>
      </form>
    </div>
  );
}
