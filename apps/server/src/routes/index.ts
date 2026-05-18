import { FastifyInstance } from 'fastify';

export async function router(fastify: FastifyInstance) {
  fastify.get('/health', async (request, reply) => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  fastify.get('/api/products', async (request, reply) => {
    return { data: [], message: 'Products route' };
  });

  // More routes will be added here
}
