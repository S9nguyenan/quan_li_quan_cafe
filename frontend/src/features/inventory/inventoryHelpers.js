export const emptyIngredientForm = {
  name: "",
  unit: "g",
  stock: "",
  minStock: ""
};

export const emptyTransactionForm = {
  ingredientId: "",
  type: "import",
  direction: "increase",
  quantity: "",
  note: ""
};

export const unitOptions = ["g", "kg", "ml", "l", "cái", "lon", "chai", "gói"];

export function formatNumber(value) {
  return Number(value || 0).toLocaleString("vi-VN");
}

export function formatDateTime(value) {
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

export function getStatusLabel(status) {
  const labels = {
    ok: "Ổn định",
    low: "Sắp hết",
    out: "Hết hàng"
  };

  return labels[status] || status;
}

export function getStatusClass(status) {
  const classes = {
    ok: "status-empty",
    low: "status-reserved",
    out: "status-occupied"
  };

  return classes[status] || "status-muted";
}

export function getTransactionTypeLabel(type) {
  const labels = {
    import: "Nhập kho",
    adjust: "Điều chỉnh",
    consume: "Tiêu hao"
  };

  return labels[type] || type;
}

export function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể xử lý dữ liệu kho.";
}
