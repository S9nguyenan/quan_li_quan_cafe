import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const roleToPrisma = {
  admin: "ADMIN",
  staff: "STAFF",
  ADMIN: "ADMIN",
  STAFF: "STAFF"
};

const roleToClient = {
  ADMIN: "admin",
  STAFF: "staff"
};

const employeeSchema = z.object({
  fullName: z.string().trim().min(1, "Họ tên không được để trống."),
  username: z.string().trim().min(1, "Tài khoản không được để trống."),
  email: z.string().trim().email("Email không hợp lệ."),
  password: z.string().min(1).optional().or(z.literal("")),
  role: z.enum(["admin", "staff", "ADMIN", "STAFF"]).default("staff"),
  status: z.enum(["active", "locked"]).default("active")
});

const updateEmployeeSchema = employeeSchema.partial();

function toClientEmployee(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    username: user.username ?? "",
    email: user.email,
    role: roleToClient[user.role] ?? user.role,
    status: user.isActive ? "active" : "locked",
    isSystemOwner: user.isSystemOwner,
    createdAt: user.createdAt,
    handledOrders: user._count?.orders ?? 0,
    handledPayments: user._count?.payments ?? 0
  };
}

function employeeInclude() {
  return {
    _count: { select: { orders: true, payments: true } }
  };
}

async function hashPassword(password) {
  return bcrypt.hash(password || "123456", 10);
}

async function getEmployeeOrThrow(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: employeeInclude()
  });

  if (!user) {
    throw httpError(404, "Không tìm thấy nhân viên.");
  }

  return user;
}

function assertNotSelf(actorId, targetId, message) {
  if (actorId === targetId) {
    throw httpError(400, message);
  }
}

function assertSystemOwnerCanChange(targetUser, nextData = {}) {
  if (!targetUser.isSystemOwner) {
    return;
  }

  const nextRole = nextData.role;
  const nextActive = nextData.isActive;

  if (nextRole === "STAFF" || nextActive === false) {
    throw httpError(400, "Admin gốc không thể bị khóa hoặc hạ quyền.");
  }
}

export const employeesService = {
  async list() {
    const users = await prisma.user.findMany({
      include: employeeInclude(),
      orderBy: { createdAt: "desc" }
    });

    return users.map(toClientEmployee);
  },

  async create(payload) {
    const data = employeeSchema.parse(payload);
    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        username: data.username,
        email: data.email,
        passwordHash,
        role: roleToPrisma[data.role],
        isActive: data.status === "active",
        isSystemOwner: false
      },
      include: employeeInclude()
    });

    return toClientEmployee(user);
  },

  async update(actorId, id, payload) {
    const currentUser = await getEmployeeOrThrow(id);
    const data = updateEmployeeSchema.parse(payload);
    const nextRole = data.role ? roleToPrisma[data.role] : undefined;
    const nextActive = data.status ? data.status === "active" : undefined;

    if (actorId === id) {
      if (nextRole === "STAFF") {
        throw httpError(400, "Bạn không thể tự hạ quyền tài khoản đang đăng nhập.");
      }

      if (nextActive === false) {
        throw httpError(400, "Bạn không thể tự khóa tài khoản đang đăng nhập.");
      }
    }

    assertSystemOwnerCanChange(currentUser, { role: nextRole, isActive: nextActive });

    const updateData = {
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      role: nextRole,
      isActive: nextActive
    };

    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      include: employeeInclude()
    });

    return toClientEmployee(user);
  },

  async toggleStatus(actorId, id) {
    assertNotSelf(actorId, id, "Bạn không thể tự khóa tài khoản đang đăng nhập.");

    const user = await getEmployeeOrThrow(id);
    assertSystemOwnerCanChange(user, { isActive: !user.isActive });

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
      include: employeeInclude()
    });

    return toClientEmployee(updatedUser);
  },

  async resetPassword(id) {
    const user = await prisma.user.update({
      where: { id },
      data: { passwordHash: await hashPassword("123456") },
      include: employeeInclude()
    });

    return toClientEmployee(user);
  },

  async remove(actorId, id) {
    assertNotSelf(actorId, id, "Bạn không thể tự xóa tài khoản đang đăng nhập.");

    const user = await getEmployeeOrThrow(id);

    if (user.isSystemOwner) {
      throw httpError(400, "Admin gốc không thể bị xóa.");
    }

    if (user.role === "ADMIN") {
      throw httpError(400, "Không thể xóa tài khoản admin. Hãy hạ quyền admin xuống nhân viên trước nếu cần.");
    }

    const hasOperationData = user._count.orders > 0 || user._count.payments > 0;
    if (hasOperationData) {
      const lockedUser = await prisma.user.update({
        where: { id },
        data: { isActive: false },
        include: employeeInclude()
      });

      return { mode: "locked", employee: toClientEmployee(lockedUser) };
    }

    await prisma.user.delete({ where: { id } });
    return { mode: "deleted", id };
  }
};
