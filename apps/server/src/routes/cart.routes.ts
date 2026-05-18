import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "@webtix/database";

const syncCartSchema = z.object({
  items: z.array(z.object({
    variantId: z.string(),
    quantity: z.number().min(1),
  })),
});

export default async function cartRoutes(fastify: FastifyInstance) {
  // Get current user cart
  fastify.get("/", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const cart = await prisma.cart.findUnique({
        where: { userId: request.user.id },
        include: {
          items: {
            include: {
              variant: {
                include: { product: { include: { images: true } } }
              }
            }
          },
          coupon: true,
        },
      });

      return reply.send(cart || { items: [] });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Sync cart from local storage to database
  fastify.post("/sync", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const data = syncCartSchema.parse(request.body);
      
      let cart = await prisma.cart.findUnique({ where: { userId: request.user.id } });
      
      if (!cart) {
        cart = await prisma.cart.create({ data: { userId: request.user.id } });
      }

      // Clear existing items and create new ones (simplest sync strategy for now)
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

      if (data.items.length > 0) {
        await prisma.cartItem.createMany({
          data: data.items.map(item => ({
            cartId: cart!.id,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        });
      }

      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          items: {
            include: {
              variant: {
                include: { product: { include: { images: true } } }
              }
            }
          }
        },
      });

      return reply.send(updatedCart);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "Invalid data", details: error.errors });
      }
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });
}
