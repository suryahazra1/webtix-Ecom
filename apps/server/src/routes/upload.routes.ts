import { FastifyInstance } from "fastify";
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";

export default async function uploadRoutes(fastify: FastifyInstance) {
  // Ensure uploads directory exists
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Serve static files for uploads
  // Note: in a real app, you'd use @fastify/static
  fastify.register(require("@fastify/static"), {
    root: uploadDir,
    prefix: "/uploads/",
  });

  // Upload endpoint (Admin only)
  fastify.post("/", { preValidation: [fastify.requireAdmin] }, async (request, reply) => {
    try {
      const data = await request.file();
      if (!data) {
        return reply.code(400).send({ error: "No file uploaded" });
      }

      const filename = `${Date.now()}-${data.filename}`;
      const filepath = path.join(uploadDir, filename);
      
      await pipeline(data.file, fs.createWriteStream(filepath));

      const fileUrl = `/uploads/${filename}`;
      
      return reply.send({ url: fileUrl });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: "Internal Server Error" });
    }
  });
}
