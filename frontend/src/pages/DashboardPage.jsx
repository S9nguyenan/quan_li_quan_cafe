import { useEffect, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { apiRequest } from "../api/client.js";
import { PageHeader } from "../components/PageHeader.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { DashboardFilters } from "../features/dashboard/DashboardFilters.jsx";
import { EmployeePerformanceTable } from "../features/dashboard/EmployeePerformanceTable.jsx";
import { RecentOrdersTable } from "../features/dashboard/RecentOrdersTable.jsx";
import { RevenueChart } from "../features/dashboard/RevenueChart.jsx";
import { TopProductsChart } from "../features/dashboard/TopProductsChart.jsx";
import { TopProductsTable } from "../features/dashboard/TopProductsTable.jsx";

const emptyDashboard = {
  stats: {
    todayRevenue: "0đ",
    monthRevenue: "0đ",
    todayOrders: "0",
    soldProducts: "0",
    bestSeller: "Chưa có",
    topEmployee: "Chưa có"
  },
  revenueByDay: [],
  topProductChart: [],
  topProducts: [],
  recentOrders: [],
  employeePerformance: []
};

function getApiError(error) {
  if (error.message === "Failed to fetch") {
    return "Không kết nối được backend ở cổng 4000.";
  }

  return error.message || "Không thể tải dashboard.";
}

function buildQuery(filters) {
  if (filters.from && filters.to) {
    return `from=${encodeURIComponent(filters.from)}&to=${encodeURIComponent(filters.to)}`;
  } else {
    return `preset=${encodeURIComponent(filters.preset || "today")}`;
  }
}

export function DashboardPage() {
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [filters, setFilters] = useState({ preset: "today", from: "", to: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (nextFilters) => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(`/dashboard/summary?${buildQuery(nextFilters)}`);
      setDashboard(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(filters);
  }, [filters, loadDashboard]);

  function handlePresetChange(preset) {
    const nextFilters = { preset, from: "", to: "" };
    setFilters(nextFilters);
  }

  function handleDateChange(field, value) {
    const nextFilters = { ...filters, preset: "", [field]: value };
    setFilters(nextFilters);
  }

  return (
    <>
      <PageHeader
        title="Dashboard doanh thu"
        description="Theo dõi doanh thu, đơn hàng, sản phẩm bán chạy và hiệu suất nhân viên."
      />

      {error ? (
        <div className="page-alert">
          <span>{error}</span>
          <button className="secondary-button" type="button" onClick={() => loadDashboard(filters)}>
            <RefreshCw size={16} />
            Tải lại
          </button>
        </div>
      ) : null}

      <section className="stat-grid dashboard-stat-grid">
        <StatCard label="Doanh thu hôm nay" value={dashboard.stats.todayRevenue} tone="green" />
        <StatCard label="Doanh thu tháng này" value={dashboard.stats.monthRevenue} />
        <StatCard label="Tổng số đơn hôm nay" value={dashboard.stats.todayOrders} tone="amber" />
        <StatCard label="Tổng số sản phẩm đã bán" value={dashboard.stats.soldProducts} />
        <StatCard label="Sản phẩm bán chạy nhất" value={dashboard.stats.bestSeller} tone="green" />
        <StatCard label="Nhân viên doanh thu cao nhất" value={dashboard.stats.topEmployee} />
      </section>

      <DashboardFilters
        filters={filters}
        onPresetChange={handlePresetChange}
        onDateChange={handleDateChange}
      />

      {loading ? <div className="data-loading">Đang tải dữ liệu dashboard</div> : null}

      {!loading ? (
        <>
          <section className="dashboard-chart-grid">
            <RevenueChart data={dashboard.revenueByDay} />
            <TopProductsChart data={dashboard.topProductChart} />
          </section>

          <section className="dashboard-table-grid">
            <TopProductsTable products={dashboard.topProducts} />
            <RecentOrdersTable orders={dashboard.recentOrders} />
          </section>

          <EmployeePerformanceTable employees={dashboard.employeePerformance} />
        </>
      ) : null}
    </>
  );
}
