import { Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";
import { MenuList } from "../features/menu/MenuList.jsx";

const fallbackCategories = ["Cà phê", "Trà", "Bánh", "Nước ép"];

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể xử lý dữ liệu món.";
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function uniqueCategories(categories) {
  const seen = new Set();
  return categories.filter((category) => {
    const key = normalizeText(category);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const searchMatch = item.name.toLowerCase().includes(searchText.trim().toLowerCase());
        const categoryMatch = categoryFilter === "all" || item.category === categoryFilter;
        return searchMatch && categoryMatch;
      }),
    [categoryFilter, items, searchText]
  );

  async function loadMenu() {
    setLoading(true);
    setError("");

    try {
      const [menuData, categoryData] = await Promise.all([
        apiRequest("/menu-items"),
        apiRequest("/menu-items/categories")
      ]);
      setItems(menuData);
      setCategories(uniqueCategories([...fallbackCategories, ...categoryData]));
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMenu();
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await apiRequest(`/menu-items/${deleteTarget.id}`, { method: "DELETE" });
      if (result.mode === "deactivated") {
        setItems((current) => current.filter((item) => item.id !== result.item.id));
      } else {
        setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      }
      setDeleteTarget(null);
    } catch (deleteError) {
      setError(getApiError(deleteError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Quản lý menu"
        description="Admin thêm, sửa và xóa món để đưa lên menu phục vụ."
        action={
          <Link className="primary-button" to="/menu/new">
            <Plus size={18} />
            Thêm món
          </Link>
        }
      />

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={loadMenu}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      <section className="menu-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input type="search" value={searchText} onChange={(event) => setSearchText(event.target.value)} />
        </div>
        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">Tất cả danh mục</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </section>

      {loading ? <div className="data-loading">Đang tải danh sách món</div> : null}

      {!loading && filteredItems.length === 0 ? (
        <div className="data-loading">Chưa có món phù hợp với bộ lọc hiện tại.</div>
      ) : null}

      <MenuList items={filteredItems} onDeleteRequest={setDeleteTarget} />

      {deleteTarget ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setDeleteTarget(null)}>
              <X size={18} />
            </button>
            <Trash2 size={24} />
            <h2>Xóa món</h2>
            <p>{deleteTarget.name}</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setDeleteTarget(null)}>
                Hủy
              </button>
              <button className="danger-button" type="button" onClick={confirmDelete} disabled={saving}>
                {saving ? "Đang xóa" : "Xóa món"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
