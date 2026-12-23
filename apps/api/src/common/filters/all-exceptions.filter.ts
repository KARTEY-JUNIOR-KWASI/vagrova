import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    const message =
      typeof exceptionResponse === 'object' && exceptionResponse !== null && 'message' in exceptionResponse
        ? (exceptionResponse as any).message
        : exception instanceof Error
          ? exception.message
          : 'Internal server error';

    if (status >= 500) {
      const errStack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(
        `[5XX] ${request.method} ${request.url} -> ${status}: ${message}`,
        errStack,
      );

      const webhookUrl = process.env.ERROR_WEBHOOK_URL;
      if (webhookUrl) {
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service: 'vagrova-api',
            environment: process.env.NODE_ENV || 'development',
            status,
            method: request.method,
            path: request.url,
            message,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => undefined);
      }
    }

    if (!response.headersSent) {
      response.status(status).json(
        typeof exceptionResponse === 'object' && exceptionResponse !== null
          ? exceptionResponse
          : {
              statusCode: status,
              message,
              path: request.url,
              timestamp: new Date().toISOString(),
            },
      );
    }
  }
}
