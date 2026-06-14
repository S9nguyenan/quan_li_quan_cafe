import { Edit3, Package, RefreshCw, SlidersHorizontal, Trash2 } from "lucide-react";
import { formatNumber, getStatusClass, getStatusLabel } from "./inventoryHelpers.js";

export function IngredientList({
  ingredients,
  loading,
  totalCount,
  currentPage,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
  onOpenImport,
  onOpenAdjust
}) {
  if (loading) {
    return <div className="data-loading">Đang tải danh sách nguyên liệu</div>;
  }

  if (ingredients.length === 0) {
    return <div className="data-loading">Chưa có nguyên liệu phù hợp với bộ lọc hiện tại.</div>;
  }

  return (
    <section className="inventory-list-section">
      <div className="inventory-grid">
        {ingredients.map((ingredient) => (
          <article className="cafe-table-card inventory-card" key={ingredient.id}>
            <div className="table-card-top">
              <div>
                <h2>{ingredient.name}</h2>
                <span>{ingredient.unit}</span>
              </div>
              <div className="table-card-icon">
                <Package size={22} />
              </div>
            </div>

            <div className="table-meta-grid">
              <span>
                Tồn kho: {formatNumber(ingredient.stock)} {ingredient.unit}
              </span>
              <span>
                Cảnh báo dưới: {formatNumber(ingredient.minStock)} {ingredient.unit}
              </span>
            </div>

            <span className={`status-pill ${getStatusClass(ingredient.status)}`}>
              {getStatusLabel(ingredient.status)}
            </span>

            <div className="table-card-actions">
              <button className="secondary-button" type="button" onClick={() => onOpenImport(ingredient)}>
                <RefreshCw size={16} />
                Nhập kho
              </button>
              <button className="secondary-button" type="button" onClick={() => onOpenAdjust(ingredient)}>
                <SlidersHorizontal size={16} />
                Điều chỉnh
              </button>
              <button className="secondary-button" type="button" onClick={() => onEdit(ingredient)}>
                <Edit3 size={16} />
                Sửa
              </button>
              <button className="danger-button" type="button" onClick={() => onDelete(ingredient)}>
                <Trash2 size={16} />
                Xóa
              </button>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="pagination-row">
          <span>
            Trang {currentPage}/{totalPages} · {totalCount} nguyên liệu
          </span>
          <div className="pagination-buttons">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                className={page === currentPage ? "pagination-button active" : "pagination-button"}
                type="button"
                key={page}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
