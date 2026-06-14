import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const statusToPrisma = {
  empty: "EMPTY",
  occupied: "OCCUPIED",
  reserved: "RESERVED",
  EMPTY: "EMPTY",
  OCCUPIED: "OCCUPIED",
  RESERVED: "RESERVED"
};

const statusToClient = {
  EMPTY: "empty",
  OCCUPIED: "occupied",
  RESERVED: "reserved"
};

const tableSchema = z.object({
  name: z.string().trim().min(1, "Tên bàn không được để trống."),
  seats: z.coerce.number().int().positive("Số ghế phải lớn hơn 0.").default(2),
  room: z.string().trim().min(1, "Khu vực không được để trống."),
  status: z.enum(["empty", "occupied", "reserved", "EMPTY", "OCCUPIED", "RESERVED"]).optional()
});

const updateTableSchema = tableSchema.partial();

function toClientTable(table) {
  return {
    id: table.id,
    name: table.name,
    seats: table.seats,
    room: table.room,
    status: statusToClient[table.status] ?? table.status,
    createdAt: table.createdAt,
    updatedAt: table.updatedAt
  };
}

function normalizeTablePayload(payload) {
  const data = { ...payload };

  if (data.status) {
    data.status = statusToPrisma[data.status];
  }

  return data;
}

export const tablesService = {
  async list() {
    const tables = await prisma.cafeTable.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" }
    });
    return tables.map(toClientTable);
  },

  async create(payload) {
    const data = normalizeTablePayload(tableSchema.parse(payload));
    const table = await prisma.cafeTable.create({ data });
    return toClientTable(table);
  },

  async update(id, payload) {
    const data = normalizeTablePayload(updateTableSchema.parse(payload));
    const table = await prisma.cafeTable.update({ where: { id }, data });
    return toClientTable(table);
  },

  async remove(id) {
    const openOrder = await prisma.order.findFirst({
      where: {
        tableId: id,
        status: "OPEN"
      },
      select: { id: true }
    });

    if (openOrder) {
      throw httpError(400, "Không thể xóa bàn đang có order mở.");
    }

    const usedInOrder = await prisma.order.findFirst({
      where: { tableId: id },
      select: { id: true }
    });

    if (usedInOrder) {
      const table = await prisma.cafeTable.update({
        where: { id },
        data: { isActive: false, status: "EMPTY" }
      });

      return { mode: "deactivated", table: toClientTable(table) };
    }

    await prisma.cafeTable.delete({ where: { id } });
    return { mode: "deleted", id };
  }
};
