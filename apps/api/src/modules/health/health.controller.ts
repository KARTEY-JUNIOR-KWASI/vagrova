import { Controller, Get, HttpCode, HttpStatus, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async check() {
    const startedAt = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const mem = process.memoryUsage();
      return {
        status: 'ok',
        service: 'vagrova-api',
        db: 'connected',
        dbLatencyMs: Date.now() - startedAt,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMb: Math.round(mem.rss / (1024 * 1024)),
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      throw new ServiceUnavailableException({
        status: 'degraded',
        service: 'vagrova-api',
        db: 'unreachable',
        timestamp: new Date().toISOString(),
        error: err instanceof Error ? err.message : 'Database ping failed',
      });
    }
  }
}
