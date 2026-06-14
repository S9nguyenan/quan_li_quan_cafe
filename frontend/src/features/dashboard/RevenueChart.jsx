import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

function formatCurrency(value) {
  return `${Math.round(value / 1000).toLocaleString("vi-VN")}k`;
}

export function RevenueChart({ data }) {
  return (
    <section className="chart-panel">
      <h2>Doanh thu theo ngày</h2>
      <div className="chart-frame">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2e7d68" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#2e7d68" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis tickFormatter={formatCurrency} tickLine={false} axisLine={false} width={54} />
            <Tooltip formatter={(value) => [`${Number(value).toLocaleString("vi-VN")}đ`, "Doanh thu"]} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#2e7d68"
              strokeWidth={3}
              fill="url(#revenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
