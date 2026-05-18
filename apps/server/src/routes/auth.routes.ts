import { FastifyInstance } from "fastify";
import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "@webtix/database";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/register", async (request, reply) => {
    try {
      const data = registerSchema.parse(request.body);
      const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
      
      if (existingUser) {
        return reply.code(400).send({ error: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const userCount = await prisma.user.count();
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role: userCount === 0 || data.email === "admin@webtix.com" ? "ADMIN" : "USER",
        },
      });

      const token = fastify.jwt.sign({ id: user.id, email: user.email, role: user.role });
      
      return reply.code(201).send({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "Invalid data", details: error.errors });
      }
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  fastify.post("/login", async (request, reply) => {
    try {
      const data = loginSchema.parse(request.body);
      const user = await prisma.user.findUnique({ where: { email: data.email } });

      if (!user || !user.password) {
        return reply.code(401).send({ error: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(data.password, user.password);
      if (!isMatch) {
        return reply.code(401).send({ error: "Invalid credentials" });
      }

      if (user.isBlocked) {
        return reply.code(403).send({ error: "Account is blocked" });
      }

      const token = fastify.jwt.sign({ id: user.id, email: user.email, role: user.role });
      
      return reply.send({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "Invalid data", details: error.errors });
      }
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  fastify.get("/me", { preValidation: [fastify.authenticate] }, async (request, reply) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: request.user.id },
        select: { id: true, name: true, email: true, role: true, image: true, createdAt: true },
      });

      if (!user) {
        return reply.code(404).send({ error: "User not found" });
      }

      return reply.send(user);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });
}
