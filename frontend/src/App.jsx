import { Link, Navigate, Route, Routes } from "react-router-dom";
import { useState } from "react";
import { apiRequest } from "./api/client.js";
import { AppLayout } from "./components/AppLayout.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { EmployeesPage } from "./pages/EmployeesPage.jsx";
import { InventoryPage } from "./pages/InventoryPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { MenuCreatePage } from "./pages/MenuCreatePage.jsx";
import { MenuPage } from "./pages/MenuPage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { PaymentsPage } from "./pages/PaymentsPage.jsx";
import { TablesPage } from "./pages/TablesPage.jsx";

function getStoredUser() {
  const rawUser = localStorage.getItem("currentUser");

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    return null;
  }
}

function getHomePath(user) {
  return user?.role === "ADMIN" ? "/dashboard" : "/tables";
}

function RequireRole({ currentUser, allowedRoles, children }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/no-access" replace />;
  }

  return children;
}

function NoAccessPage({ currentUser }) {
  return (
    <section className="empty-state-page">
      <div className="empty-state-box">
        <span>Không có quyền truy cập</span>
        <h1>Trang này chỉ dành cho tài khoản có quyền phù hợp.</h1>
        <p>Vui lòng quay lại khu vực làm việc của tài khoản hiện tại.</p>
        <Link className="primary-button" to={getHomePath(currentUser)}>
          Quay lại
        </Link>
      </div>
    </section>
  );
}

export function App() {
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  async function login(credentials) {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: credentials.username.trim(),
        password: credentials.password
      })
    });

    localStorage.setItem("accessToken", result.accessToken);
    localStorage.setItem("currentUser", JSON.stringify(result.user));
    setCurrentUser(result.user);
    return result.user;
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to={getHomePath(currentUser)} replace />
          ) : (
            <LoginPage onLogin={login} />
          )
        }
      />
      <Route
        element={
          currentUser ? (
            <AppLayout currentUser={currentUser} onLogout={logout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route index element={<Navigate to={getHomePath(currentUser)} replace />} />
        <Route
          path="/dashboard"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route path="/tables" element={<TablesPage currentUser={currentUser} />} />
        <Route
          path="/menu"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <MenuPage />
            </RequireRole>
          }
        />
        <Route
          path="/menu/new"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <MenuCreatePage />
            </RequireRole>
          }
        />
        <Route
          path="/menu/:id/edit"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <MenuCreatePage />
            </RequireRole>
          }
        />
        <Route path="/orders" element={<OrdersPage currentUser={currentUser} />} />
        <Route path="/payments" element={<PaymentsPage currentUser={currentUser} />} />
        <Route
          path="/employees"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <EmployeesPage currentUser={currentUser} />
            </RequireRole>
          }
        />
        <Route
          path="/inventory"
          element={
            <RequireRole currentUser={currentUser} allowedRoles={["ADMIN"]}>
              <InventoryPage />
            </RequireRole>
          }
        />
        <Route path="/no-access" element={<NoAccessPage currentUser={currentUser} />} />
      </Route>
      <Route path="*" element={<Navigate to={currentUser ? getHomePath(currentUser) : "/login"} replace />} />
    </Routes>
  );
}
