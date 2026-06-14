import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";
import { MenuForm } from "../features/menu/MenuForm.jsx";

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể lưu món.";
}

export function MenuCreatePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const editingId = id ? Number(id) : null;
  const [editingItem, setEditingItem] = useState(null);
  const [categories, setCategories] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(Boolean(editingId));
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [items, categoryData, ingredientData] = await Promise.all([
          apiRequest("/menu-items"),
          apiRequest("/menu-items/categories"),
          apiRequest("/menu-items/ingredients")
        ]);

        setCategories(categoryData);
        setIngredients(ingredientData);

        if (editingId) {
          const item = items.find((menuItem) => menuItem.id === editingId);
          if (!item) {
            setNotFound(true);
            return;
          }
          setEditingItem(item);
        }
      } catch (loadError) {
        setError(getApiError(loadError));
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [editingId]);

  if (notFound) {
    return <Navigate to="/menu" replace />;
  }

  async function handleSubmit(payload) {
    setSaving(true);
    setError("");

    try {
      if (editingItem) {
        await apiRequest(`/menu-items/${editingItem.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload)
        });
      } else {
        await apiRequest("/menu-items", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      navigate("/menu");
    } catch (saveError) {
      setError(getApiError(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={editingItem ? "Sửa món" : "Thêm món"}
        description={
          editingItem
            ? "Cập nhật thông tin, kích cỡ và thuộc tính của món."
            : "Tạo món mới để đưa lên menu."
        }
        action={
          <Link className="secondary-button" to="/menu">
            <ArrowLeft size={18} />
            Quay lại
          </Link>
        }
      />

      {error ? <div className="page-alert">{error}</div> : null}
      {loading ? <div className="data-loading">Đang tải dữ liệu món</div> : null}

      {!loading ? (
        <MenuForm
          categories={categories}
          ingredients={ingredients}
          initialItem={editingItem}
          saving={saving}
          submitLabel={editingItem ? "Cập nhật món" : "Lưu món"}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  );
}
