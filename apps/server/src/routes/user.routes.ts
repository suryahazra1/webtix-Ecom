import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "@webtix/database";

const addressSchema = z.object({
  street: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(2),
  country: z.string().min(2),
  isDefault: z.boolean().optional(),
});

export default async function userRoutes(fastify: FastifyInstance) {
  // Get user addresses
  fastify.get("/addresses", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const addresses = await prisma.address.findMany({
        where: { userId: request.user.id },
        orderBy: { isDefault: 'desc' },
      });
      return reply.send(addresses);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Create address
  fastify.post("/addresses", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const data = addressSchema.parse(request.body);
      
      if (data.isDefault) {
        await prisma.address.updateMany({
          where: { userId: request.user.id },
          data: { isDefault: false },
        });
      }

      const address = await prisma.address.create({
        data: {
          ...data,
          userId: request.user.id,
        },
      });

      return reply.code(201).send(address);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "Invalid data", details: error.errors });
      }
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Delete address
  fastify.delete("/addresses/:id", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const address = await prisma.address.findUnique({ where: { id } });
      if (!address || address.userId !== request.user.id) {
        return reply.code(404).send({ error: "Address not found" });
      }

      await prisma.address.delete({ where: { id } });
      return reply.send({ success: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });
}
