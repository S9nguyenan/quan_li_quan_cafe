import { prisma } from "../../config/prisma.js";

const dayMs = 24 * 60 * 60 * 1000;

function startOfDay(date) {
  const nextDate = new Date(date);
  nextDate.setHours(0, 0, 0, 0);
  return nextDate;
}

function endOfDay(date) {
  const nextDate = new Date(date);
  nextDate.setHours(23, 59, 59, 999);
  return nextDate;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function resolveRange(query) {
  const now = new Date();

  if (query.from && query.to) {
    return {
      from: startOfDay(new Date(query.from)),
      to: endOfDay(new Date(query.to))
    };
  }

  if (query.preset === "last7") {
    return {
      from: startOfDay(new Date(Date.now() - 6 * dayMs)),
      to: endOfDay(now)
    };
  }

  if (query.preset === "month") {
    return {
      from: startOfMonth(now),
      to: endOfMonth(now)
    };
  }

  return {
    from: startOfDay(now),
    to: endOfDay(now)
  };
}

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function formatDateLabel(date) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit"
  }).format(date);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

function createRevenueDays(from, to, payments) {
  const revenueByDate = new Map();
  for (const payment of payments) {
    const key = startOfDay(payment.paidAt).toISOString();
    revenueByDate.set(key, (revenueByDate.get(key) ?? 0) + Number(payment.amount));
  }

  const days = [];
  for (let current = startOfDay(from); current <= to; current = new Date(current.getTime() + dayMs)) {
    const key = current.toISOString();
    days.push({
      date: formatDateLabel(current),
      revenue: revenueByDate.get(key) ?? 0
    });
  }

  return days;
}

function buildTopProducts(payments) {
  const productMap = new Map();

  for (const payment of payments) {
    for (const item of payment.order.items) {
      const existing = productMap.get(item.menuItemId) ?? {
        id: item.menuItemId,
        name: item.menuItem?.name ?? "",
        quantity: 0,
        revenueValue: 0
      };
      existing.quantity += item.quantity;
      existing.revenueValue += Number(item.lineTotal);
      productMap.set(item.menuItemId, existing);
    }
  }

  return Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      revenueValue: item.revenueValue,
      revenue: formatCurrency(item.revenueValue)
    }));
}

function buildEmployeePerformance(payments, orders) {
  const employeeMap = new Map();

  for (const order of orders) {
    if (!order.user) {
      continue;
    }

    const existing = employeeMap.get(order.user.id) ?? {
      id: order.user.id,
      name: order.user.fullName,
      orders: 0,
      paidOrders: 0,
      revenueValue: 0
    };
    existing.orders += 1;
    employeeMap.set(order.user.id, existing);
  }

  for (const payment of payments) {
    const cashier = payment.cashier ?? payment.order.user;
    if (!cashier) {
      continue;
    }

    const existing = employeeMap.get(cashier.id) ?? {
      id: cashier.id,
      name: cashier.fullName,
      orders: 0,
      paidOrders: 0,
      revenueValue: 0
    };
    existing.paidOrders += 1;
    existing.revenueValue += Number(payment.amount);
    employeeMap.set(cashier.id, existing);
  }

  return Array.from(employeeMap.values())
    .sort((a, b) => b.revenueValue - a.revenueValue)
    .map((employee) => ({
      ...employee,
      revenue: formatCurrency(employee.revenueValue)
    }));
}

function buildRecentOrders(orders) {
  return orders.slice(0, 10).map((order) => ({
    id: `HD-${String(order.id).padStart(4, "0")}`,
    time: formatDateTime(order.createdAt),
    total: formatCurrency(order.totalPrice),
    status: order.status === "PAID" ? "Đã thanh toán" : "Chờ thanh toán"
  }));
}

export const dashboardService = {
  async summary(query) {
    const range = resolveRange(query);
    const todayRange = { from: startOfDay(new Date()), to: endOfDay(new Date()) };
    const monthRange = { from: startOfMonth(new Date()), to: endOfMonth(new Date()) };

    const paymentInclude = {
      cashier: { select: { id: true, fullName: true } },
      order: {
        include: {
          user: { select: { id: true, fullName: true } },
          items: { include: { menuItem: true } }
        }
      }
    };

    const [rangePayments, todayPayments, monthPayments, rangeOrders, recentOrders] = await Promise.all([
      prisma.payment.findMany({
        where: { paidAt: { gte: range.from, lte: range.to } },
        orderBy: { paidAt: "asc" },
        include: paymentInclude
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: todayRange.from, lte: todayRange.to } },
        include: paymentInclude
      }),
      prisma.payment.findMany({
        where: { paidAt: { gte: monthRange.from, lte: monthRange.to } },
        include: paymentInclude
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: range.from, lte: range.to } },
        include: { user: { select: { id: true, fullName: true } } }
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { payment: true }
      })
    ]);

    const topProducts = buildTopProducts(rangePayments);
    const employeePerformance = buildEmployeePerformance(rangePayments, rangeOrders);
    const todayRevenue = todayPayments.reduce((total, payment) => total + Number(payment.amount), 0);
    const monthRevenue = monthPayments.reduce((total, payment) => total + Number(payment.amount), 0);
    const soldProducts = rangePayments.reduce(
      (total, payment) =>
        total + payment.order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0),
      0
    );

    return {
      stats: {
        todayRevenue: formatCurrency(todayRevenue),
        monthRevenue: formatCurrency(monthRevenue),
        todayOrders: String(todayPayments.length),
        soldProducts: String(soldProducts),
        bestSeller: topProducts[0]?.name ?? "Chưa có",
        topEmployee: employeePerformance[0]?.name ?? "Chưa có"
      },
      revenueByDay: createRevenueDays(range.from, range.to, rangePayments),
      topProductChart: topProducts.map((product) => ({
        name: product.name,
        quantity: product.quantity
      })),
      topProducts,
      recentOrders: buildRecentOrders(recentOrders),
      employeePerformance,
      range: {
        from: range.from,
        to: range.to
      }
    };
  }
};
