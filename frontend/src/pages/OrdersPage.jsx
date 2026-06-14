import { Minus, Plus, RefreshCw, ShoppingCart, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";

const allCategory = "Tất cả";
const defaultCategories = ["Cà phê", "Trà", "Bánh", "Nước ép"];

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const displayCategoryMap = {
  "ca phe": "Cà phê",
  tra: "Trà",
  banh: "Bánh",
  "nuoc ep": "Nước ép",
};

const getDisplayCategory = (category) => {
  const normalized = normalizeText(category);
  return displayCategoryMap[normalized] || category;
};

const uniqueCategories = (categories) => {
  const seen = new Set();

  return categories.reduce((result, category) => {
    const label = getDisplayCategory(category);
    const key = normalizeText(label);

    if (!key || seen.has(key)) {
      return result;
    }

    seen.add(key);
    result.push(label);
    return result;
  }, []);
};

const formatCurrency = (value) => `${Number(value || 0).toLocaleString("vi-VN")}đ`;

const getStatusLabel = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();
  const labels = {
    empty: "Trống",
    occupied: "Đang phục vụ",
    reserved: "Đã đặt",
  };

  return labels[normalizedStatus] || status;
};

const getApiError = (error) => error?.data?.message || error?.message || "Có lỗi xảy ra.";

const getChoiceName = (choice) =>
  typeof choice === "string" ? choice : choice?.name || "";

const getProductStockLabel = (product) => {
  if (product.stockStatus === "not_configured" || product.availableQuantity === null) {
    return "Chưa có công thức";
  }

  if (product.stockStatus === "out") {
    return "Hết nguyên liệu";
  }

  return `Còn làm được ${product.availableQuantity} món`;
};

const getDefaultOptions = (product) =>
  product.optionGroups?.reduce((result, group) => {
    if (group.choices?.[0]) {
      result[group.name] = getChoiceName(group.choices[0]);
    }

    return result;
  }, {}) || {};

const getCartItemKey = ({ productId, sizeId, selectedOptions }) =>
  JSON.stringify({
    productId,
    sizeId: sizeId || null,
    selectedOptions: selectedOptions || {},
  });

const hasRecipeLimit = (product) =>
  product.availableQuantity !== null && product.availableQuantity !== undefined;

export function OrdersPage({ currentUser }) {
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(allCategory);
  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [selectedSizeId, setSelectedSizeId] = useState("");
  const [selectedOptions, setSelectedOptions] = useState({});
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const categories = useMemo(
    () => [
      allCategory,
      ...uniqueCategories([
        ...defaultCategories,
        ...products.map((product) => product.category).filter(Boolean),
      ]),
    ],
    [products],
  );

  const activeProducts = useMemo(
    () => products.filter((product) => product.active !== false),
    [products],
  );

  const filteredProducts = useMemo(() => {
    if (selectedCategory === allCategory) {
      return activeProducts;
    }

    const selectedKey = normalizeText(selectedCategory);
    return activeProducts.filter(
      (product) => normalizeText(product.category) === selectedKey,
    );
  }, [activeProducts, selectedCategory]);

  const availableTables = useMemo(
    () => tables.filter((table) => table.status !== "reserved"),
    [tables],
  );

  const selectedTable = useMemo(
    () => tables.find((table) => String(table.id) === String(selectedTableId)),
    [tables, selectedTableId],
  );

  const openOrders = useMemo(
    () => orders.filter((order) => order.status === "open"),
    [orders],
  );

  const selectedOpenOrder = useMemo(
    () =>
      openOrders.find(
        (order) => String(order.tableId) === String(selectedTableId),
      ),
    [openOrders, selectedTableId],
  );

  const cartTotal = useMemo(
    () =>
      cartItems.reduce((total, item) => {
        const sizeAdd = Number(item.size?.priceAdd || 0);
        return total + (Number(item.product.price || 0) + sizeAdd) * item.quantity;
      }, 0),
    [cartItems],
  );

  const getProductQuantityInCart = (productId) =>
    cartItems
      .filter((item) => item.productId === productId)
      .reduce((total, item) => total + item.quantity, 0);

  const loadOrderData = async () => {
    setLoading(true);
    setError("");

    try {
      const [tableData, menuData, orderData] = await Promise.all([
        apiRequest("/tables"),
        apiRequest("/menu-items"),
        apiRequest("/orders"),
      ]);

      setTables(tableData);
      setProducts(menuData);
      setOrders(orderData);

      if (!selectedTableId && tableData[0]) {
        setSelectedTableId(String(tableData[0].id));
      }
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrderData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCustomizeModal = (product) => {
    if (product.stockStatus === "out") {
      setError("Món này đã hết nguyên liệu.");
      return;
    }

    const firstSize = product.sizes?.[0];

    setCustomizingProduct(product);
    setSelectedSizeId(firstSize ? String(firstSize.id) : "");
    setSelectedOptions(getDefaultOptions(product));
  };

  const closeCustomizeModal = () => {
    setCustomizingProduct(null);
    setSelectedSizeId("");
    setSelectedOptions({});
  };

  const addProductToCart = () => {
    if (!customizingProduct) {
      return;
    }

    const quantityInCart = getProductQuantityInCart(customizingProduct.id);
    if (
      hasRecipeLimit(customizingProduct) &&
      quantityInCart + 1 > customizingProduct.availableQuantity
    ) {
      setError(`Món này chỉ còn làm được ${customizingProduct.availableQuantity} phần.`);
      return;
    }

    const selectedSize =
      customizingProduct.sizes?.find((size) => String(size.id) === String(selectedSizeId)) ||
      null;

    const nextItem = {
      productId: customizingProduct.id,
      product: customizingProduct,
      sizeId: selectedSize?.id || null,
      size: selectedSize,
      selectedOptions,
      quantity: 1,
    };

    const nextKey = getCartItemKey(nextItem);

    setCartItems((currentItems) => {
      const existingIndex = currentItems.findIndex(
        (item) => getCartItemKey(item) === nextKey,
      );

      if (existingIndex === -1) {
        return [...currentItems, nextItem];
      }

      return currentItems.map((item, index) =>
        index === existingIndex ? { ...item, quantity: item.quantity + 1 } : item,
      );
    });

    setError("");
    setSuccessMessage("");
    closeCustomizeModal();
  };

  const updateCartQuantity = (index, change) => {
    if (change > 0) {
      const targetItem = cartItems[index];
      const quantityInCart = getProductQuantityInCart(targetItem.productId);

      if (
        hasRecipeLimit(targetItem.product) &&
        quantityInCart + change > targetItem.product.availableQuantity
      ) {
        setError(`Món này chỉ còn làm được ${targetItem.product.availableQuantity} phần.`);
        return;
      }
    }

    setCartItems((currentItems) =>
      currentItems
        .map((item, itemIndex) =>
          itemIndex === index
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
    setError("");
  };

  const removeCartItem = (index) => {
    setCartItems((currentItems) =>
      currentItems.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const submitOrder = async () => {
    setError("");
    setSuccessMessage("");

    if (!selectedTableId) {
      setError("Vui lòng chọn bàn trước khi tạo order.");
      return;
    }

    if (!cartItems.length) {
      setError("Vui lòng chọn ít nhất một món.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        tableId: Number(selectedTableId),
        staffId: currentUser?.id || null,
        items: cartItems.map((item) => ({
          menuItemId: item.productId,
          quantity: item.quantity,
          sizeId: item.sizeId,
          selectedOptions: item.selectedOptions,
        })),
      };

      const savedOrder = selectedOpenOrder
        ? await apiRequest(`/orders/${selectedOpenOrder.id}/items`, {
            method: "POST",
            body: JSON.stringify({ items: payload.items }),
          })
        : await apiRequest("/orders", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      const invoiceCode = `HD-${String(savedOrder.id).padStart(4, "0")}`;
      setSuccessMessage(
        selectedOpenOrder
          ? `Đã gọi thêm món vào ${invoiceCode}.`
          : `Đã tạo order ${invoiceCode}.`,
      );
      setCartItems([]);
      await loadOrderData();
    } catch (submitError) {
      setError(getApiError(submitError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Tạo order"
        description="Nhân viên chọn bàn, tạo order mới hoặc gọi thêm món vào bàn đang phục vụ."
        action={
          <button className="secondary-button" type="button" onClick={loadOrderData}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        }
      />

      {error ? <div className="error-banner">{error}</div> : null}
      {successMessage ? <div className="success-banner">{successMessage}</div> : null}

      {loading ? (
        <div className="data-loading">Đang tải dữ liệu order...</div>
      ) : (
        <div className="order-layout">
          <div className="order-workspace">
          <section className="order-section">
            <div className="order-section-header">
              <div>
                <h2>Chọn bàn</h2>
                <p>Bàn trống sẽ tạo order mới, bàn đang phục vụ sẽ được gọi thêm món vào order hiện tại.</p>
              </div>
            </div>

            <div className="order-table-grid">
              {availableTables.map((table) => (
                <button
                  className={`order-table ${
                    String(selectedTableId) === String(table.id) ? "active" : ""
                  }`}
                  key={table.id}
                  type="button"
                  onClick={() => setSelectedTableId(String(table.id))}
                >
                  <span>{table.name}</span>
                  <strong className={`status-text status-text-${table.status?.toLowerCase()}`}>
                    {getStatusLabel(table.status)}
                  </strong>
                  <small>
                    {table.seats} ghế · {table.room || "Khu chung"}
                  </small>
                </button>
              ))}
            </div>
          </section>

          <section className="order-section">
            <div className="order-section-header">
              <div>
                <h2>Chọn món</h2>
              </div>
              <span>{filteredProducts.length} món</span>
            </div>

            <div className="category-tabs">
              {categories.map((category) => (
                <button
                  className={selectedCategory === category ? "active" : ""}
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            {filteredProducts.length ? (
              <div className="order-menu-grid">
                {filteredProducts.map((product) => {
                  const isOutOfStock = product.stockStatus === "out";

                  return (
                  <button
                    className={`order-product-card ${isOutOfStock ? "disabled" : ""}`}
                    key={product.id}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => openCustomizeModal(product)}
                  >
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} />
                    ) : (
                      <div className="product-image-empty">Chưa có ảnh</div>
                    )}
                    <div>
                      <h3>{product.name}</h3>
                      <p>{getDisplayCategory(product.category)}</p>
                      <span className={`product-stock-label stock-${product.stockStatus}`}>
                        {getProductStockLabel(product)}
                      </span>
                      <div className="order-product-bottom">
                        <strong>{formatCurrency(product.price)}</strong>
                        <Plus size={16} />
                      </div>
                    </div>
                  </button>
                  );
                })}
              </div>
            ) : (
              <div className="data-loading">Chưa có món phù hợp với bộ lọc hiện tại.</div>
            )}
          </section>
          </div>

          <aside className="order-cart-panel">
            <div className="order-section-header">
              <div>
                <h2>{selectedOpenOrder ? "Gọi thêm món" : "Giỏ order"}</h2>
                <p>{selectedTable ? selectedTable.name : "Chưa chọn bàn"}</p>
              </div>
              <ShoppingCart size={20} />
            </div>

            {selectedOpenOrder ? (
              <div className="cart-item existing-order-box">
                <div>
                  <h3>Order hiện tại HD-{String(selectedOpenOrder.id).padStart(4, "0")}</h3>
                  <p>
                    {selectedOpenOrder.items.reduce((count, item) => count + item.quantity, 0)} món ·{" "}
                    {formatCurrency(selectedOpenOrder.totalPrice)}
                  </p>
                </div>
                <div className="tag-row">
                  {selectedOpenOrder.items.slice(0, 4).map((item) => (
                    <span className="soft-tag" key={item.id}>
                      {item.name} x{item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="cart-item-list">
              {cartItems.length ? (
                cartItems.map((item, index) => {
                  const reachedRecipeLimit =
                    hasRecipeLimit(item.product) &&
                    getProductQuantityInCart(item.productId) >= item.product.availableQuantity;

                  return (
                  <div className="cart-item" key={`${item.productId}-${index}`}>
                    <div>
                      <h3>{item.product.name}</h3>
                      <p>
                        {item.size?.label || "Mặc định"}
                        {Object.keys(item.selectedOptions || {}).length
                          ? ` · ${Object.entries(item.selectedOptions)
                              .map(([group, choice]) => `${group}: ${choice}`)
                              .join(" · ")}`
                          : ""}
                      </p>
                      <strong>
                        {formatCurrency(
                          Number(item.product.price || 0) + Number(item.size?.priceAdd || 0),
                        )}
                      </strong>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          aria-label="Giảm số lượng"
                          type="button"
                          onClick={() => updateCartQuantity(index, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          aria-label="Tăng số lượng"
                          type="button"
                          disabled={reachedRecipeLimit}
                          onClick={() => updateCartQuantity(index, 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        className="icon-button"
                        aria-label="Xóa món"
                        type="button"
                        onClick={() => removeCartItem(index)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  );
                })
              ) : (
                <div className="empty-cart">Chưa có món nào trong order.</div>
              )}
            </div>

            <div className="order-total-box">
              <span>Tổng tiền</span>
              <strong>{formatCurrency(cartTotal)}</strong>
            </div>

            <button
              className="primary-button full-width"
              type="button"
              disabled={saving || !cartItems.length}
              onClick={submitOrder}
            >
              {saving
                ? selectedOpenOrder
                  ? "Đang gọi thêm món..."
                  : "Đang tạo order..."
                : selectedOpenOrder
                  ? "Gọi thêm món"
                  : "Tạo order"}
            </button>
          </aside>
        </div>
      )}

      {customizingProduct ? (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-panel compact-modal" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <h2>{customizingProduct.name}</h2>
                <p>{formatCurrency(customizingProduct.price)}</p>
              </div>
              <button
                className="icon-button"
                aria-label="Đóng"
                type="button"
                onClick={closeCustomizeModal}
              >
                <X size={18} />
              </button>
            </div>

            {customizingProduct.sizes?.length ? (
              <div className="option-section">
                <h3>Kích cỡ</h3>
                <div className="choice-grid">
                  {customizingProduct.sizes.map((size) => (
                    <button
                      className={String(selectedSizeId) === String(size.id) ? "active" : ""}
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSizeId(String(size.id))}
                    >
                      <span>{size.label}</span>
                      <small>+{formatCurrency(size.priceAdd)}</small>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {customizingProduct.optionGroups?.map((group) => (
              <div className="option-section" key={group.id || group.name}>
                <h3>{group.name}</h3>
                <div className="choice-grid">
                  {group.choices?.map((choice) => {
                    const choiceName = getChoiceName(choice);

                    return (
                    <button
                      className={selectedOptions[group.name] === choiceName ? "active" : ""}
                      key={choice.id || choiceName}
                      type="button"
                      onClick={() =>
                        setSelectedOptions((currentOptions) => ({
                          ...currentOptions,
                          [group.name]: choiceName,
                        }))
                      }
                    >
                      <span>{choiceName}</span>
                    </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button className="primary-button full-width" type="button" onClick={addProductToCart}>
              Thêm vào order
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
