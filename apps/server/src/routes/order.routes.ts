import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "@webtix/database";

const createOrderSchema = z.object({
  shippingAddressId: z.string(),
  paymentMethod: z.enum(["COD", "RAZORPAY"]),
});

export default async function orderRoutes(fastify: FastifyInstance) {
  // Get user orders
  fastify.get("/", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const orders = await prisma.order.findMany({
        where: { userId: request.user.id },
        include: {
          items: {
            include: { variant: { include: { product: { include: { images: true } } } } }
          }
        },
        orderBy: { createdAt: "desc" },
      });
      return reply.send(orders);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Get single order
  fastify.get("/:id", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const order = await prisma.order.findUnique({
        where: { id },
        include: {
          items: {
            include: { variant: { include: { product: { include: { images: true } } } } }
          }
        },
      });

      if (!order || (order.userId !== request.user.id && request.user.role !== "ADMIN")) {
        return reply.code(404).send({ error: "Order not found" });
      }

      return reply.send(order);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Create order
  fastify.post("/", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const data = createOrderSchema.parse(request.body);

      // Get cart
      const cart = await prisma.cart.findUnique({
        where: { userId: request.user.id },
        include: {
          items: {
            include: { variant: { include: { product: true } } }
          }
        }
      });

      if (!cart || cart.items.length === 0) {
        return reply.code(400).send({ error: "Cart is empty" });
      }

      // Get address
      const address = await prisma.address.findUnique({ where: { id: data.shippingAddressId } });
      if (!address || address.userId !== request.user.id) {
        return reply.code(400).send({ error: "Invalid shipping address" });
      }

      // Calculate totals
      let totalAmount = 0;
      cart.items.forEach((item: any) => {
        const price = item.variant.product.salePrice ?? item.variant.product.basePrice;
        totalAmount += price * item.quantity;
      });

      const shippingFee = totalAmount > 999 ? 0 : 50;
      const taxAmount = totalAmount * 0.18; // 18% GST example
      const finalAmount = totalAmount + shippingFee + taxAmount;

      // Format address string for snapshot
      const addressString = `${address.street}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;

      // Create Order
      const order = await prisma.$transaction(async (tx: any) => {
        const newOrder = await tx.order.create({
          data: {
            userId: request.user.id,
            totalAmount,
            shippingFee,
            taxAmount,
            finalAmount,
            shippingAddress: addressString,
            billingAddress: addressString,
            paymentMethod: data.paymentMethod,
            paymentStatus: data.paymentMethod === "COD" ? "PENDING" : "PENDING",
            status: "PENDING",
            items: {
              create: cart.items.map((item: any) => ({
                variantId: item.variantId,
                quantity: item.quantity,
                price: item.variant.product.salePrice ?? item.variant.product.basePrice
              }))
            }
          },
          include: { items: true }
        });

        // Clear cart
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

        return newOrder;
      });

      return reply.code(201).send(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "Invalid data", details: error.errors });
      }
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Admin Routes Below
  fastify.get("/all", { preValidation: [fastify.requireAdmin] }, async (request, reply) => {
    try {
      const orders = await prisma.order.findMany({
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      });
      return reply.send(orders);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });
}
