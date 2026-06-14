import { Banknote, CheckCircle2, CreditCard, Minus, QrCode, Receipt, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";

const paymentMethods = [
  { value: "cash", label: "Tiền mặt" },
  { value: "bank_transfer", label: "Chuyển khoản" },
  { value: "card", label: "Thẻ" }
];

const methodIcons = {
  cash: Banknote,
  bank_transfer: QrCode,
  card: CreditCard
};

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function formatTime(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể xử lý thanh toán.";
}

export function PaymentsPage({ currentUser }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0].value);
  const [paidMessage, setPaidMessage] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [deleteItemTarget, setDeleteItemTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [error, setError] = useState("");

  const openOrders = useMemo(() => orders.filter((order) => order.status === "open"), [orders]);
  const selectedOrder = openOrders.find((order) => order.id === selectedOrderId) ?? openOrders[0];
  const subtotal = selectedOrder?.totalPrice ?? 0;
  const total = subtotal;

  const orderSummaries = useMemo(
    () =>
      openOrders.map((order) => ({
        ...order,
        invoiceCode: `HD-${String(order.id).padStart(4, "0")}`,
        itemCount: order.items.reduce((count, item) => count + item.quantity, 0)
      })),
    [openOrders]
  );

  async function loadOrders() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/orders");
      const waitingOrders = data.filter((order) => order.status === "open");
      setOrders(data);
      setSelectedOrderId((current) => {
        if (waitingOrders.some((order) => order.id === current)) {
          return current;
        }
        return waitingOrders[0]?.id ?? "";
      });
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function syncOrder(updatedOrder) {
    if (updatedOrder.status !== "open") {
      setOrders((current) => current.filter((order) => order.id !== updatedOrder.id));
      setSelectedOrderId("");
      return;
    }

    setOrders((current) =>
      current.map((order) => (order.id === updatedOrder.id ? updatedOrder : order))
    );
    setSelectedOrderId(updatedOrder.id);
  }

  async function paySelectedOrder() {
    if (!selectedOrder) {
      return;
    }

    setSaving(true);
    setError("");
    setPaidMessage("");

    try {
      const result = await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: selectedOrder.id,
          method: paymentMethod
        })
      });

      setPaidMessage(`HD-${String(selectedOrder.id).padStart(4, "0")} đã thanh toán bởi ${currentUser?.fullName}.`);
      setOrders((current) => current.filter((order) => order.id !== result.order.id));
      setSelectedOrderId("");
      await loadOrders();
    } catch (payError) {
      setError(getApiError(payError));
    } finally {
      setSaving(false);
    }
  }

  async function cancelSelectedOrder() {
    if (!cancelTarget) {
      return;
    }

    setSaving(true);
    setError("");
    setPaidMessage("");

    try {
      await apiRequest(`/orders/${cancelTarget.id}/cancel`, { method: "PATCH" });
      setPaidMessage(`HD-${String(cancelTarget.id).padStart(4, "0")} đã được hủy và hoàn kho.`);
      setOrders((current) => current.filter((order) => order.id !== cancelTarget.id));
      setSelectedOrderId("");
      setCancelTarget(null);
      await loadOrders();
    } catch (cancelError) {
      setError(getApiError(cancelError));
    } finally {
      setSaving(false);
    }
  }

  async function decreaseOrderItem(item) {
    if (!selectedOrder || item.quantity <= 1) {
      return;
    }

    setEditingItemId(item.id);
    setError("");
    setPaidMessage("");

    try {
      const updatedOrder = await apiRequest(`/orders/${selectedOrder.id}/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: item.quantity - 1 })
      });
      syncOrder(updatedOrder);
    } catch (updateError) {
      setError(getApiError(updateError));
    } finally {
      setEditingItemId(null);
    }
  }

  async function deleteOrderItem() {
    if (!selectedOrder || !deleteItemTarget) {
      return;
    }

    setEditingItemId(deleteItemTarget.id);
    setError("");
    setPaidMessage("");

    try {
      const updatedOrder = await apiRequest(
        `/orders/${selectedOrder.id}/items/${deleteItemTarget.id}`,
        { method: "DELETE" }
      );
      syncOrder(updatedOrder);
      setDeleteItemTarget(null);
    } catch (deleteError) {
      setError(getApiError(deleteError));
    } finally {
      setEditingItemId(null);
    }
  }

  function clearPaidMessage() {
    setPaidMessage("");
  }

  return (
    <>
      <PageHeader
        title="Thanh toán"
        description="Kiểm tra hóa đơn, chọn phương thức và ghi nhận thanh toán."
      />

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={loadOrders}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      {paidMessage ? (
        <section className="payment-success">
          <CheckCircle2 size={20} />
          <span>{paidMessage}</span>
          <button className="ghost-button" type="button" onClick={clearPaidMessage}>
            Đóng
          </button>
        </section>
      ) : null}

      {loading ? <div className="data-loading">Đang tải order chờ thanh toán</div> : null}

      {!loading ? (
        <section className="payment-layout">
          <div className="payment-order-list">
            <div className="payment-section-header">
              <h2>Order chờ thanh toán</h2>
              <span>{openOrders.length} order</span>
            </div>

            {orderSummaries.length > 0 ? (
              orderSummaries.map((order) => (
                <button
                  className={order.id === selectedOrder?.id ? "payment-order-card active" : "payment-order-card"}
                  type="button"
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                >
                  <div>
                    <strong>{order.table?.name}</strong>
                    <span>{order.invoiceCode}</span>
                  </div>
                  <div>
                    <small>{formatTime(order.createdAt)}</small>
                    <strong>{formatCurrency(order.totalPrice)}</strong>
                  </div>
                  <div className="payment-order-meta">
                    <span>{order.itemCount} món</span>
                    <span>Chờ thanh toán</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="empty-cart">
                <Receipt size={28} />
                <p>Không có order chờ thanh toán.</p>
              </div>
            )}
          </div>

          <aside className="payment-detail-panel">
            {selectedOrder ? (
              <>
                <div className="payment-section-header">
                  <div>
                    <h2>HD-{String(selectedOrder.id).padStart(4, "0")}</h2>
                    <span>{selectedOrder.table?.name}</span>
                    <span>Người tạo order: {selectedOrder.user?.fullName}</span>
                  </div>
                  <Receipt size={24} />
                </div>

                <div className="operation-staff-field">
                  Nhân viên thu ngân
                  <div className="staff-display-box">{currentUser?.fullName}</div>
                </div>

                <div className="payment-items">
                  {selectedOrder.items.map((item) => (
                    <article className="payment-item-row" key={item.id}>
                      <div>
                        <h3>{item.name}</h3>
                        <p>{item.sizeLabel}</p>
                        {Object.values(item.selectedOptions ?? {}).filter(Boolean).length > 0 ? (
                          <div className="tag-row">
                            {Object.values(item.selectedOptions)
                              .filter(Boolean)
                              .map((option) => (
                                <span className="soft-tag" key={option}>
                                  {option}
                                </span>
                              ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="payment-item-price">
                        <div className="payment-item-actions">
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => decreaseOrderItem(item)}
                            disabled={editingItemId === item.id || saving || item.quantity <= 1}
                            title="Giảm số lượng"
                          >
                            <Minus size={15} />
                          </button>
                          <span>x{item.quantity}</span>
                          <button
                            className="icon-button danger-icon-button"
                            type="button"
                            onClick={() => setDeleteItemTarget(item)}
                            disabled={editingItemId === item.id || saving}
                            title="Xóa món"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <strong>{formatCurrency(item.lineTotal)}</strong>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="payment-summary-box">
                  <div>
                    <span>Tạm tính</span>
                    <strong>{formatCurrency(subtotal)}</strong>
                  </div>
                  <div>
                    <span>Giảm giá</span>
                    <strong>{formatCurrency(0)}</strong>
                  </div>
                  <div className="payment-total-row">
                    <span>Tổng thanh toán</span>
                    <strong>{formatCurrency(total)}</strong>
                  </div>
                </div>

                <div className="payment-methods">
                  <h2>Phương thức thanh toán</h2>
                  <div className="payment-method-grid">
                    {paymentMethods.map((method) => {
                      const Icon = methodIcons[method.value];
                      return (
                        <button
                          className={paymentMethod === method.value ? "payment-method active" : "payment-method"}
                          type="button"
                          key={method.value}
                          onClick={() => setPaymentMethod(method.value)}
                        >
                          <Icon size={18} />
                          {method.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="payment-actions">
                  <button className="danger-button" type="button" onClick={() => setCancelTarget(selectedOrder)} disabled={saving}>
                    <Trash2 size={18} />
                    Hủy order
                  </button>
                  <button className="primary-button" type="button" onClick={paySelectedOrder} disabled={saving}>
                    <CheckCircle2 size={18} />
                    {saving ? "Đang thanh toán" : "Xác nhận thanh toán"}
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <Receipt size={28} />
                <p>Chọn một order để thanh toán.</p>
              </div>
            )}
          </aside>
        </section>
      ) : null}

      {deleteItemTarget && selectedOrder ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setDeleteItemTarget(null)}>
              <X size={18} />
            </button>
            <Trash2 size={24} />
            <h2>Xóa món khỏi order</h2>
            <p>
              {deleteItemTarget.name} · x{deleteItemTarget.quantity} · HD-
              {String(selectedOrder.id).padStart(4, "0")}
            </p>
            <p>Món này sẽ được xóa khỏi order, tổng tiền được cập nhật và nguyên liệu đã trừ sẽ được hoàn lại kho.</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setDeleteItemTarget(null)}>
                Giữ lại
              </button>
              <button className="danger-button" type="button" onClick={deleteOrderItem} disabled={editingItemId === deleteItemTarget.id}>
                {editingItemId === deleteItemTarget.id ? "Đang xóa" : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {cancelTarget ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setCancelTarget(null)}>
              <X size={18} />
            </button>
            <Trash2 size={24} />
            <h2>Hủy order</h2>
            <p>HD-{String(cancelTarget.id).padStart(4, "0")} · {cancelTarget.table?.name}</p>
            <p>Order sẽ chuyển sang trạng thái đã hủy, bàn trở về trống và nguyên liệu đã trừ sẽ được hoàn lại kho.</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setCancelTarget(null)}>
                Không hủy
              </button>
              <button className="danger-button" type="button" onClick={cancelSelectedOrder} disabled={saving}>
                {saving ? "Đang hủy" : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
