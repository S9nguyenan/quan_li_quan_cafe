import { Edit, ImageOff, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString("vi-VN")}đ`;
}

function getStockLabel(item) {
  if (item.stockStatus === "not_configured" || item.availableQuantity === null) {
    return "Chưa có công thức";
  }

  if (item.stockStatus === "out") {
    return "Hết nguyên liệu";
  }

  return `Còn ${item.availableQuantity} món`;
}

export function MenuList({ items, onDeleteRequest }) {
  return (
    <section className="menu-list">
      {items.map((item) => (
        <article className="product-row" key={item.id}>
          <div className="product-image">
            {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <ImageOff size={24} />}
          </div>

          <div className="product-main">
            <div className="product-title-row">
              <h2>{item.name}</h2>
              <span className={item.active ? "status-pill status-available" : "status-pill status-muted"}>
                {item.active ? "Đang bán" : "Tạm ẩn"}
              </span>
              <span className={`status-pill stock-${item.stockStatus}`}>
                {getStockLabel(item)}
              </span>
            </div>
            <p>{item.category}</p>
            <div className="tag-row">
              {item.sizes.map((size) => (
                <span className="soft-tag" key={size.id}>
                  {size.label} +{formatPrice(size.priceAdd)}
                </span>
              ))}
              {item.optionGroups
                .flatMap((group) => group.choices)
                .slice(0, 4)
                .map((option) => (
                  <span className="soft-tag" key={option}>
                    {option}
                  </span>
                ))}
            </div>
          </div>

          <div className="product-side">
            <strong>{formatPrice(item.price)}</strong>
            <div className="product-actions">
              <Link className="secondary-button" to={`/menu/${item.id}/edit`}>
                <Edit size={16} />
                Sửa
              </Link>
              <button className="danger-button" type="button" onClick={() => onDeleteRequest(item)}>
                <Trash2 size={16} />
                Xóa
              </button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
