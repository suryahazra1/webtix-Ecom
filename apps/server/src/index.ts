import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import authPlugin from "./plugins/auth";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import uploadRoutes from "./routes/upload.routes";

const fastify = Fastify({
  logger: true,
});

// Plugins
fastify.register(cors, {
  origin: true,
});
fastify.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});
fastify.register(authPlugin);

// Routes
fastify.get("/health", async () => {
  return { status: "ok" };
});

fastify.register(authRoutes, { prefix: "/api/auth" });
fastify.register(userRoutes, { prefix: "/api/users" });
fastify.register(productRoutes, { prefix: "/api/products" });
fastify.register(cartRoutes, { prefix: "/api/cart" });
fastify.register(orderRoutes, { prefix: "/api/orders" });
fastify.register(uploadRoutes, { prefix: "/api/uploads" });

// Setup Global Error Handler
fastify.setErrorHandler((error, request, reply) => {
  if (error.validation) {
     reply.status(400).send({ error: "Validation Error", details: error.validation });
  } else {
    fastify.log.error(error);
    reply.status(500).send({ error: "Internal Server Error" });
  }
});

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 8000;
    await fastify.listen({ port, host: "0.0.0.0" });
    console.log(`Server is running on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
