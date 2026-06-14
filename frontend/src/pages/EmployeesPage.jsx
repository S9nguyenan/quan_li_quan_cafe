import { KeyRound, Lock, Pencil, Plus, RefreshCw, ShieldCheck, Trash2, Unlock, UserRound, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";

const employeeRoles = [
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Nhân viên" }
];

const employeeStatuses = [
  { value: "active", label: "Đang hoạt động" },
  { value: "locked", label: "Bị khóa" }
];

const emptyForm = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  role: "staff",
  status: "active"
};

function getRoleLabel(role) {
  return employeeRoles.find((item) => item.value === role)?.label ?? role;
}

function getStatusLabel(status) {
  return employeeStatuses.find((item) => item.value === status)?.label ?? status;
}

function formatDate(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể xử lý nhân viên.";
}

export function EmployeesPage({ currentUser }) {
  const [employees, setEmployees] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const summary = useMemo(
    () => ({
      total: employees.length,
      active: employees.filter((employee) => employee.status === "active").length,
      locked: employees.filter((employee) => employee.status === "locked").length,
      admins: employees.filter((employee) => employee.role === "admin").length
    }),
    [employees]
  );

  async function loadEmployees() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/employees");
      setEmployees(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function canToggleEmployee(employee) {
    return !employee.isSystemOwner && employee.id !== currentUser?.id;
  }

  function canDeleteEmployee(employee) {
    return employee.role !== "admin" && !employee.isSystemOwner && employee.id !== currentUser?.id;
  }

  function openCreateForm() {
    setEditingEmployee(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEditForm(employee) {
    setEditingEmployee(employee);
    setForm({
      fullName: employee.fullName,
      username: employee.username,
      email: employee.email,
      password: "",
      role: employee.role,
      status: employee.status
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingEmployee(null);
    setForm(emptyForm);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveEmployee(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
      status: form.status
    };

    if (!payload.fullName || !payload.username || !payload.email) {
      setError("Họ tên, tài khoản và email không được để trống.");
      return;
    }

    setSaving(true);

    try {
      const savedEmployee = editingEmployee
        ? await apiRequest(`/employees/${editingEmployee.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
          })
        : await apiRequest("/employees", {
            method: "POST",
            body: JSON.stringify(payload)
          });

      setEmployees((current) =>
        editingEmployee
          ? current.map((employee) => (employee.id === editingEmployee.id ? savedEmployee : employee))
          : [savedEmployee, ...current]
      );
      setMessage(editingEmployee ? "Đã cập nhật nhân viên." : "Đã thêm nhân viên.");
      closeForm();
    } catch (saveError) {
      setError(getApiError(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(employee) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updatedEmployee = await apiRequest(`/employees/${employee.id}/toggle-status`, {
        method: "PATCH"
      });
      setEmployees((current) =>
        current.map((item) => (item.id === employee.id ? updatedEmployee : item))
      );
    } catch (toggleError) {
      setError(getApiError(toggleError));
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
    setMessage("");

    try {
      const result = await apiRequest(`/employees/${deleteTarget.id}`, { method: "DELETE" });
      if (result.mode === "locked") {
        setEmployees((current) =>
          current.map((employee) => (employee.id === result.employee.id ? result.employee : employee))
        );
        setMessage("Nhân viên đã có dữ liệu vận hành nên tài khoản được khóa thay vì xóa.");
      } else {
        setEmployees((current) => current.filter((employee) => employee.id !== deleteTarget.id));
        setMessage("Đã xóa nhân viên.");
      }
      setDeleteTarget(null);
    } catch (deleteError) {
      setError(getApiError(deleteError));
    } finally {
      setSaving(false);
    }
  }

  async function confirmResetPassword() {
    if (!resetTarget) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updatedEmployee = await apiRequest(`/employees/${resetTarget.id}/reset-password`, {
        method: "PATCH"
      });
      setEmployees((current) =>
        current.map((employee) => (employee.id === resetTarget.id ? updatedEmployee : employee))
      );
      setMessage(`Đã reset mật khẩu của ${resetTarget.fullName} về 123456.`);
      setResetTarget(null);
    } catch (resetError) {
      setError(getApiError(resetError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Quản lý nhân viên"
        description="Tạo tài khoản, phân quyền và khóa/mở tài khoản nhân viên."
        action={
          <button className="primary-button" type="button" onClick={openCreateForm}>
            <Plus size={18} />
            Thêm nhân viên
          </button>
        }
      />

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={loadEmployees}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      {message ? <div className="payment-success">{message}</div> : null}
      {loading ? <div className="data-loading">Đang tải danh sách nhân viên</div> : null}

      {!loading ? (
        <>
          <section className="employee-summary-grid">
            <div className="employee-summary-item">
              <span>Tổng tài khoản</span>
              <strong>{summary.total}</strong>
            </div>
            <div className="employee-summary-item">
              <span>Đang hoạt động</span>
              <strong>{summary.active}</strong>
            </div>
            <div className="employee-summary-item">
              <span>Bị khóa</span>
              <strong>{summary.locked}</strong>
            </div>
            <div className="employee-summary-item">
              <span>Admin</span>
              <strong>{summary.admins}</strong>
            </div>
          </section>

          <section className="data-section">
            <h2>Danh sách nhân viên</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nhân viên</th>
                    <th>Tài khoản</th>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th>Order</th>
                    <th>Thanh toán</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-cell">
                          <span className="employee-avatar">
                            <UserRound size={18} />
                          </span>
                          <strong>{employee.fullName}</strong>
                          {employee.isSystemOwner ? (
                            <span className="soft-tag">
                              <ShieldCheck size={14} />
                              Admin gốc
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td>{employee.username}</td>
                      <td>{employee.email}</td>
                      <td>{getRoleLabel(employee.role)}</td>
                      <td>
                        <span className={employee.status === "active" ? "status-pill status-empty" : "status-pill status-muted"}>
                          {getStatusLabel(employee.status)}
                        </span>
                      </td>
                      <td>{formatDate(employee.createdAt)}</td>
                      <td>{employee.handledOrders}</td>
                      <td>{employee.handledPayments}</td>
                      <td>
                        <div className="table-action-row">
                          <button className="secondary-button" type="button" onClick={() => openEditForm(employee)}>
                            <Pencil size={16} />
                            Sửa
                          </button>
                          {canToggleEmployee(employee) ? (
                            <button className="secondary-button" type="button" onClick={() => toggleStatus(employee)} disabled={saving}>
                              {employee.status === "active" ? <Lock size={16} /> : <Unlock size={16} />}
                              {employee.status === "active" ? "Khóa" : "Mở"}
                            </button>
                          ) : null}
                          <button className="secondary-button" type="button" onClick={() => setResetTarget(employee)}>
                            <KeyRound size={16} />
                            Reset
                          </button>
                          {canDeleteEmployee(employee) ? (
                            <button className="danger-button" type="button" onClick={() => setDeleteTarget(employee)}>
                              <Trash2 size={16} />
                              Xóa
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {formOpen ? (
        <div className="side-panel-backdrop">
          <aside className="table-form-panel">
            <div className="panel-header">
              <div>
                <h2>{editingEmployee ? "Sửa nhân viên" : "Thêm nhân viên"}</h2>
                <p>{editingEmployee ? editingEmployee.fullName : "Admin tạo tài khoản cho nhân viên."}</p>
              </div>
              <button className="icon-button" type="button" onClick={closeForm}>
                <X size={18} />
              </button>
            </div>

            <form className="table-form" onSubmit={saveEmployee}>
              <label>
                Họ tên
                <input type="text" value={form.fullName} onChange={(event) => updateForm("fullName", event.target.value)} />
              </label>
              <label>
                Tài khoản
                <input type="text" value={form.username} onChange={(event) => updateForm("username", event.target.value)} />
              </label>
              <label>
                Email
                <input type="email" value={form.email} onChange={(event) => updateForm("email", event.target.value)} />
              </label>
              {!editingEmployee ? (
                <label>
                  Mật khẩu tạm
                  <input type="password" value={form.password} onChange={(event) => updateForm("password", event.target.value)} />
                </label>
              ) : null}
              <label>
                Vai trò
                <select
                  value={form.role}
                  disabled={editingEmployee?.isSystemOwner}
                  onChange={(event) => updateForm("role", event.target.value)}
                >
                  {employeeRoles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Trạng thái
                <select
                  value={form.status}
                  disabled={editingEmployee?.isSystemOwner || editingEmployee?.id === currentUser?.id}
                  onChange={(event) => updateForm("status", event.target.value)}
                >
                  {employeeStatuses.map((status) => (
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
                  {saving ? "Đang lưu" : editingEmployee ? "Cập nhật" : "Lưu nhân viên"}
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
            <h2>Xóa nhân viên</h2>
            <p>{deleteTarget.fullName}</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setDeleteTarget(null)}>
                Hủy
              </button>
              <button className="danger-button" type="button" onClick={confirmDelete} disabled={saving}>
                {saving ? "Đang xử lý" : "Xóa nhân viên"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {resetTarget ? (
        <div className="confirm-panel" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <button className="icon-button confirm-close" type="button" onClick={() => setResetTarget(null)}>
              <X size={18} />
            </button>
            <KeyRound size={24} />
            <h2>Reset mật khẩu</h2>
            <p>{resetTarget.fullName}</p>
            <div className="button-row">
              <button className="secondary-button" type="button" onClick={() => setResetTarget(null)}>
                Hủy
              </button>
              <button className="primary-button" type="button" onClick={confirmResetPassword} disabled={saving}>
                {saving ? "Đang reset" : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
