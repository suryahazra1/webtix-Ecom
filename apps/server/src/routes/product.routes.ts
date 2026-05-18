import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "@webtix/database";

const getProductsQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("12"),
  category: z.string().optional(),
  featured: z.string().optional(),
  sort: z.string().optional(),
  q: z.string().optional(),
});

export default async function productRoutes(fastify: FastifyInstance) {
  // Get categories
  fastify.get("/categories", async (request, reply) => {
    try {
      const categories = await prisma.category.findMany({
        include: { _count: { select: { products: true } } },
      });
      return reply.send(categories);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Get products
  fastify.get("/", async (request, reply) => {
    try {
      const query = getProductsQuerySchema.parse(request.query);
      const page = parseInt(query.page);
      const limit = parseInt(query.limit);
      const skip = (page - 1) * limit;

      const where: any = {};
      if (query.category && query.category !== "all") {
        where.category = { slug: query.category };
      }
      if (query.featured === "true") {
        where.isFeatured = true;
      }
      if (query.q) {
        where.OR = [
          { name: { contains: query.q, mode: "insensitive" } },
          { description: { contains: query.q, mode: "insensitive" } },
        ];
      }

      let orderBy: any = { createdAt: "desc" };
      if (query.sort === "price-asc") orderBy = { basePrice: "asc" };
      if (query.sort === "price-desc") orderBy = { basePrice: "desc" };

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: true,
            images: { orderBy: { order: "asc" } },
            variants: true,
          },
          orderBy,
          skip,
          take: limit,
        }),
        prisma.product.count({ where }),
      ]);

      return reply.send({
        products,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Get single product by slug
  fastify.get("/:slug", async (request, reply) => {
    try {
      const { slug } = request.params as { slug: string };
      const product = await prisma.product.findUnique({
        where: { slug },
        include: {
          category: true,
          images: { orderBy: { order: "asc" } },
          variants: true,
          reviews: {
            include: { user: { select: { name: true, image: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (!product) {
        return reply.code(404).send({ error: "Product not found" });
      }

      return reply.send(product);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });

  // Admin: Create Product
  fastify.post("/", { preValidation: [fastify.requireAdmin] }, async (request, reply) => {
    // Implementation for admin create product
    return reply.code(501).send({ error: "Not Implemented Yet" });
  });
}
