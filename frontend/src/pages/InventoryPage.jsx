import { Plus, RefreshCw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";
import { IngredientFormPanel } from "../features/inventory/IngredientFormPanel.jsx";
import { IngredientList } from "../features/inventory/IngredientList.jsx";
import { InventorySummary } from "../features/inventory/InventorySummary.jsx";
import { InventoryToolbar } from "../features/inventory/InventoryToolbar.jsx";
import { StockHistoryTable } from "../features/inventory/StockHistoryTable.jsx";
import { StockTransactionPanel } from "../features/inventory/StockTransactionPanel.jsx";
import {
  emptyIngredientForm,
  emptyTransactionForm,
  getApiError
} from "../features/inventory/inventoryHelpers.js";

const INVENTORY_CARD_WIDTH = 280;
const INVENTORY_VISIBLE_ROWS = 2;
const INVENTORY_STATUS_PRIORITY = {
  out: 0,
  low: 1,
  ok: 2
};

export function InventoryPage() {
  const [ingredients, setIngredients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState(null);
  const [transactionIngredient, setTransactionIngredient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [ingredientForm, setIngredientForm] = useState(emptyIngredientForm);
  const [transactionForm, setTransactionForm] = useState(emptyTransactionForm);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ingredientPage, setIngredientPage] = useState(1);
  const [ingredientsPerPage, setIngredientsPerPage] = useState(9);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const summary = useMemo(
    () => ({
      total: ingredients.length,
      ok: ingredients.filter((item) => item.status === "ok").length,
      low: ingredients.filter((item) => item.status === "low").length,
      out: ingredients.filter((item) => item.status === "out").length
    }),
    [ingredients],
  );

  const filteredIngredients = useMemo(
    () => {
      const filtered = ingredients.filter((ingredient) => {
        const searchMatch = ingredient.name
          .toLowerCase()
          .includes(searchText.trim().toLowerCase());
        const statusMatch = statusFilter === "all" || ingredient.status === statusFilter;
        return searchMatch && statusMatch;
      });

      if (statusFilter !== "all") {
        return filtered;
      }

      return [...filtered].sort((first, second) => {
        const firstPriority = INVENTORY_STATUS_PRIORITY[first.status] ?? 3;
        const secondPriority = INVENTORY_STATUS_PRIORITY[second.status] ?? 3;

        if (firstPriority !== secondPriority) {
          return firstPriority - secondPriority;
        }

        return first.name.localeCompare(second.name, "vi");
      });
    },
    [ingredients, searchText, statusFilter],
  );

  const totalIngredientPages = Math.max(
    1,
    Math.ceil(filteredIngredients.length / ingredientsPerPage),
  );

  const paginatedIngredients = useMemo(() => {
    const startIndex = (ingredientPage - 1) * ingredientsPerPage;
    return filteredIngredients.slice(startIndex, startIndex + ingredientsPerPage);
  }, [filteredIngredients, ingredientPage, ingredientsPerPage]);

  useEffect(() => {
    function updatePageSize() {
      const availableWidth = Math.max(window.innerWidth - 320, INVENTORY_CARD_WIDTH);
      const columns = Math.max(1, Math.floor(availableWidth / INVENTORY_CARD_WIDTH));
      setIngredientsPerPage(columns * INVENTORY_VISIBLE_ROWS);
    }

    updatePageSize();
    window.addEventListener("resize", updatePageSize);

    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  useEffect(() => {
    setIngredientPage(1);
  }, [searchText, statusFilter]);

  useEffect(() => {
    if (ingredientPage > totalIngredientPages) {
      setIngredientPage(totalIngredientPages);
    }
  }, [ingredientPage, totalIngredientPages]);

  async function loadInventory() {
    setLoading(true);
    setError("");

    try {
      const [ingredientData, transactionData] = await Promise.all([
        apiRequest("/inventory/ingredients"),
        apiRequest("/inventory/transactions")
      ]);
      setIngredients(ingredientData);
      setTransactions(transactionData);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInventory();
  }, []);

  function openCreateForm() {
    setEditingIngredient(null);
    setIngredientForm(emptyIngredientForm);
    setFormOpen(true);
  }

  function openEditForm(ingredient) {
    setEditingIngredient(ingredient);
    setIngredientForm({
      name: ingredient.name,
      unit: ingredient.unit,
      stock: String(ingredient.stock),
      minStock: String(ingredient.minStock)
    });
    setFormOpen(true);
  }

  function closeIngredientForm() {
    setFormOpen(false);
    setEditingIngredient(null);
    setIngredientForm(emptyIngredientForm);
  }

  function openTransactionPanel(ingredient, type) {
    setTransactionIngredient(ingredient);
    setTransactionForm({
      ...emptyTransactionForm,
      ingredientId: String(ingredient.id),
      type
    });
  }

  function closeTransactionPanel() {
    setTransactionIngredient(null);
    setTransactionForm(emptyTransactionForm);
  }

  async function submitIngredientForm(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        name: ingredientForm.name,
        unit: ingredientForm.unit,
        minStock: ingredientForm.minStock || 0,
        active: true,
        ...(!editingIngredient ? { stock: ingredientForm.stock || 0 } : {})
      };

      const savedIngredient = editingIngredient
        ? await apiRequest(`/inventory/ingredients/${editingIngredient.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
          })
        : await apiRequest("/inventory/ingredients", {
            method: "POST",
            body: JSON.stringify(payload)
          });

      setIngredients((current) => {
        if (editingIngredient) {
          return current.map((ingredient) =>
            ingredient.id === savedIngredient.id ? savedIngredient : ingredient,
          );
        }

        return [savedIngredient, ...current];
      });
      closeIngredientForm();
    } catch (submitError) {
      setError(getApiError(submitError));
    } finally {
      setSaving(false);
    }
  }

  async function submitTransactionForm(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const result = await apiRequest("/inventory/transactions", {
        method: "POST",
        body: JSON.stringify(transactionForm)
      });

      setIngredients((current) =>
        current.map((ingredient) =>
          ingredient.id === result.ingredient.id ? result.ingredient : ingredient,
        ),
      );
      setTransactions((current) => [result.transaction, ...current]);
      closeTransactionPanel();
    } catch (submitError) {
      setError(getApiError(submitError));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await apiRequest(`/inventory/ingredients/${deleteTarget.id}`, { method: "DELETE" });
      setIngredients((current) =>
        current.filter((ingredient) => ingredient.id !== deleteTarget.id),
      );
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
        title="Quản lý kho"
        description="Admin quản lý nguyên liệu, nhập kho, điều chỉnh tồn kho và theo dõi lịch sử."
        action={
          <button className="primary-button" type="button" onClick={openCreateForm}>
            <Plus size={18} />
            Thêm nguyên liệu
          </button>
        }
      />

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={loadInventory}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      <InventorySummary summary={summary} />
      <InventoryToolbar
        searchText={searchText}
        statusFilter={statusFilter}
        onSearchChange={setSearchText}
        onStatusFilterChange={setStatusFilter}
      />
      <IngredientList
        ingredients={paginatedIngredients}
        loading={loading}
        totalCount={filteredIngredients.length}
        currentPage={ingredientPage}
        totalPages={totalIngredientPages}
        onPageChange={setIngredientPage}
        onEdit={openEditForm}
        onDelete={setDeleteTarget}
        onOpenImport={(ingredient) => openTransactionPanel(ingredient, "import")}
        onOpenAdjust={(ingredient) => openTransactionPanel(ingredient, "adjust")}
      />
      <StockHistoryTable transactions={transactions} />

      {formOpen ? (
        <IngredientFormPanel
          editingIngredient={editingIngredient}
          form={ingredientForm}
          saving={saving}
          onClose={closeIngredientForm}
          onSubmit={submitIngredientForm}
          onFormChange={(patch) => setIngredientForm((current) => ({ ...current, ...patch }))}
        />
      ) : null}

      {transactionIngredient ? (
        <StockTransactionPanel
          ingredient={transactionIngredient}
          form={transactionForm}
          saving={saving}
          onClose={closeTransactionPanel}
          onSubmit={submitTransactionForm}
          onFormChange={(patch) => setTransactionForm((current) => ({ ...current, ...patch }))}
        />
      ) : null}

      {deleteTarget ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setDeleteTarget(null)}>
              <X size={18} />
            </button>
            <h2>Xóa nguyên liệu</h2>
            <p>{deleteTarget.name}</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setDeleteTarget(null)}>
                Hủy
              </button>
              <button className="danger-button" type="button" onClick={confirmDelete} disabled={saving}>
                {saving ? "Đang xóa" : "Xóa nguyên liệu"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
