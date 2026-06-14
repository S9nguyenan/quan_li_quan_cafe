import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { httpError } from "../../utils/http-error.js";

const methodToPrisma = {
  cash: "CASH",
  card: "CARD",
  bank_transfer: "BANK_TRANSFER",
  CASH: "CASH",
  CARD: "CARD",
  BANK_TRANSFER: "BANK_TRANSFER"
};

const methodToClient = {
  CASH: "cash",
  CARD: "card",
  BANK_TRANSFER: "bank_transfer"
};

const payOrderSchema = z.object({
  orderId: z.coerce.number().int().positive(),
  method: z.enum(["cash", "card", "bank_transfer", "CASH", "CARD", "BANK_TRANSFER"])
});

function toClientPayment(payment) {
  return {
    id: payment.id,
    orderId: payment.orderId,
    amount: Number(payment.amount),
    method: methodToClient[payment.method] ?? payment.method,
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt
  };
}

export const paymentsService = {
  async pay(cashierId, payload) {
    const data = payOrderSchema.parse(payload);

    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: data.orderId },
        include: {
          payment: true,
          table: true,
          user: { select: { id: true, fullName: true, role: true } }
        }
      });

      if (!order) {
        throw httpError(404, "Không tìm thấy order.");
      }

      if (order.status !== "OPEN" || order.payment) {
        throw httpError(400, "Order này không thể thanh toán.");
      }

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          cashierId,
          amount: order.totalPrice,
          method: methodToPrisma[data.method]
        }
      });

      await tx.order.update({
        where: { id: order.id },
        data: { status: "PAID" }
      });

      await tx.cafeTable.update({
        where: { id: order.tableId },
        data: { status: "EMPTY" }
      });

      return {
        payment: toClientPayment(payment),
        order: {
          id: order.id,
          table: order.table?.name,
          createdBy: order.user?.fullName,
          totalPrice: Number(order.totalPrice),
          status: "paid"
        }
      };
    });
  }
};
