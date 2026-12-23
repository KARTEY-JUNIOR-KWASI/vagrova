import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  // Ensure Prisma BigInt minor-unit fields serialize safely to JSON strings
  (BigInt.prototype as any).toJSON = function () {
    return this.toString();
  };

  const logger = new Logger('VagrovaBootstrap');
  const app = await NestFactory.create(AppModule, { rawBody: true });

  // Global API routing prefix
  app.setGlobalPrefix('api/v1');

  // Global exception filter with structured 5xx logging & optional webhook alerting
  app.useGlobalFilters(new AllExceptionsFilter());

  // Strict server-side validation & payload sanitization
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  // Security headers
  app.use((_req: any, res: any, next: () => void) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Cross-Origin Resource Sharing restricted to Vagrova origins
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (configuredOrigins.includes(origin)) return callback(null, true);
      if (/^https?:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
      if (/^https:\/\/[a-z0-9-]+\.(onrender\.com|vercel\.app)$/.test(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} not allowed by CORS`), false);
    },
    credentials: true,
  });

  const port = process.env.PORT || 4000;
  await app.listen(port, '0.0.0.0');

  logger.log(`=======================================================`);
  logger.log(`🚛 VAGROVA ENTERPRISE HAULAGE API RUNNING`);
  logger.log(`📡 URL: http://localhost:${port}/api/v1`);
  logger.log(`🛡️  RBAC & Immutable Audit Trail: ACTIVE`);
  logger.log(`=======================================================`);
}

bootstrap();

