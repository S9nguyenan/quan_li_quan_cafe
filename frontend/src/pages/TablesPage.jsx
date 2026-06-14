import { Armchair, MapPin, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";

const statusOptions = [
  { value: "empty", label: "Trống" },
  { value: "occupied", label: "Đang phục vụ" },
  { value: "reserved", label: "Đã đặt" }
];

const defaultRoomOptions = ["Tầng 1", "Tầng 2", "Sân vườn", "Phòng VIP"];

const emptyForm = {
  name: "",
  seats: "2",
  room: defaultRoomOptions[0],
  status: "empty"
};

function getStatusLabel(status) {
  return statusOptions.find((item) => item.value === status)?.label ?? status;
}

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể xử lý dữ liệu bàn.";
}

export function TablesPage({ currentUser }) {
  const canManageTables = currentUser?.role === "ADMIN";
  const [tables, setTables] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [roomFilter, setRoomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const roomOptions = useMemo(() => {
    const rooms = tables.map((table) => table.room).filter(Boolean);
    return Array.from(new Set([...defaultRoomOptions, ...rooms]));
  }, [tables]);

  const filteredTables = useMemo(
    () =>
      tables.filter((table) => {
        const roomMatch = roomFilter === "all" || table.room === roomFilter;
        const statusMatch = statusFilter === "all" || table.status === statusFilter;
        return roomMatch && statusMatch;
      }),
    [roomFilter, statusFilter, tables]
  );

  const summary = useMemo(
    () => ({
      total: tables.length,
      empty: tables.filter((table) => table.status === "empty").length,
      occupied: tables.filter((table) => table.status === "occupied").length,
      reserved: tables.filter((table) => table.status === "reserved").length
    }),
    [tables]
  );

  async function loadTables() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/tables");
      setTables(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTables();
  }, []);

  function openCreateForm() {
    setEditingTable(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEditForm(table) {
    setEditingTable(table);
    setForm({
      name: table.name,
      seats: String(table.seats),
      room: table.room,
      status: table.status
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTable(null);
    setForm(emptyForm);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveTable(event) {
    event.preventDefault();
    setError("");

    const payload = {
      name: form.name.trim(),
      seats: Number(form.seats) || 1,
      room: form.room.trim(),
      status: form.status
    };

    if (!payload.name || !payload.room) {
      setError("Tên bàn và khu vực không được để trống.");
      return;
    }

    setSaving(true);

    try {
      const savedTable = editingTable
        ? await apiRequest(`/tables/${editingTable.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
          })
        : await apiRequest("/tables", {
            method: "POST",
            body: JSON.stringify(payload)
          });

      setTables((current) =>
        editingTable
          ? current.map((table) => (table.id === editingTable.id ? savedTable : table))
          : [savedTable, ...current]
      );
      closeForm();
    } catch (saveError) {
      setError(getApiError(saveError));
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
      await apiRequest(`/tables/${deleteTarget.id}`, { method: "DELETE" });
      setTables((current) => current.filter((table) => table.id !== deleteTarget.id));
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
        title="Quản lý bàn"
        description="Theo dõi trạng thái bàn, số ghế và khu vực phục vụ."
        action={
          canManageTables ? (
            <button className="primary-button" type="button" onClick={openCreateForm}>
              <Plus size={18} />
              Thêm bàn
            </button>
          ) : null
        }
      />

      {!canManageTables ? (
        <div className="permission-note">
          Nhân viên chỉ được xem trạng thái bàn. Quyền thêm, sửa và xóa bàn dành cho admin.
        </div>
      ) : null}

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={loadTables}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      <section className="table-summary-grid">
        <div className="table-summary-item">
          <span>Tổng số bàn</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="table-summary-item">
          <span>Trống</span>
          <strong>{summary.empty}</strong>
        </div>
        <div className="table-summary-item">
          <span>Đang phục vụ</span>
          <strong>{summary.occupied}</strong>
        </div>
        <div className="table-summary-item">
          <span>Đã đặt</span>
          <strong>{summary.reserved}</strong>
        </div>
      </section>

      <section className="table-toolbar">
        <label>
          Khu vực
          <select value={roomFilter} onChange={(event) => setRoomFilter(event.target.value)}>
            <option value="all">Tất cả khu vực</option>
            {roomOptions.map((room) => (
              <option key={room}>{room}</option>
            ))}
          </select>
        </label>
        <label>
          Trạng thái
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Tất cả trạng thái</option>
            {statusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {loading ? <div className="data-loading">Đang tải danh sách bàn</div> : null}

      {!loading && filteredTables.length === 0 ? (
        <div className="data-loading">Chưa có bàn phù hợp với bộ lọc hiện tại.</div>
      ) : null}

      <section className="table-board">
        {filteredTables.map((table) => (
          <article className="cafe-table-card" key={table.id}>
            <div className="table-card-top">
              <div>
                <h2>{table.name}</h2>
                <span className={`status-pill status-${table.status}`}>{getStatusLabel(table.status)}</span>
              </div>
              <div className="table-card-icon">
                <Armchair size={22} />
              </div>
            </div>

            <div className="table-meta-grid">
              <span>
                <Armchair size={16} />
                {table.seats} ghế
              </span>
              <span>
                <MapPin size={16} />
                {table.room}
              </span>
            </div>

            {canManageTables ? (
              <div className="table-card-actions">
                <button className="secondary-button" type="button" onClick={() => openEditForm(table)}>
                  <Pencil size={16} />
                  Sửa
                </button>
                <button className="danger-button" type="button" onClick={() => setDeleteTarget(table)}>
                  <Trash2 size={16} />
                  Xóa
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </section>

      {formOpen ? (
        <div className="side-panel-backdrop">
          <aside className="table-form-panel">
            <div className="panel-header">
              <div>
                <h2>{editingTable ? "Sửa bàn" : "Thêm bàn"}</h2>
                <p>{editingTable ? editingTable.name : "Tạo bàn mới cho khu vực phục vụ."}</p>
              </div>
              <button className="icon-button" type="button" onClick={closeForm}>
                <X size={18} />
              </button>
            </div>

            <form className="table-form" onSubmit={saveTable}>
              <label>
                Tên bàn
                <input type="text" value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
              </label>
              <label>
                Số ghế
                <input
                  type="number"
                  min="1"
                  value={form.seats}
                  onChange={(event) => updateForm("seats", event.target.value)}
                />
              </label>
              <label>
                Khu vực
                <input
                  list="table-room-options"
                  type="text"
                  value={form.room}
                  onChange={(event) => updateForm("room", event.target.value)}
                />
                <datalist id="table-room-options">
                  {roomOptions.map((room) => (
                    <option key={room} value={room} />
                  ))}
                </datalist>
              </label>
              <label>
                Trạng thái
                <select value={form.status} onChange={(event) => updateForm("status", event.target.value)}>
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-actions">
                <button className="secondary-button" type="button" onClick={closeForm}>
                  Hủy
                </button>
                <button className="primary-button" type="submit" disabled={saving}>
                  {saving ? "Đang lưu" : editingTable ? "Cập nhật bàn" : "Lưu bàn"}
                </button>
              </div>
            </form>
          </aside>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setDeleteTarget(null)}>
              <X size={18} />
            </button>
            <Trash2 size={24} />
            <h2>Xóa bàn</h2>
            <p>{deleteTarget.name}</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setDeleteTarget(null)}>
                Hủy
              </button>
              <button className="danger-button" type="button" onClick={confirmDelete} disabled={saving}>
                {saving ? "Đang xóa" : "Xóa bàn"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
