import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { Neo4jError } from 'neo4j-driver';
import { LoggerService } from 'src/logger/logger.service';

@Catch(Neo4jError)
export class Neo4jExceptionFilter implements ExceptionFilter {

  constructor(
    private readonly logger: LoggerService,
  ){}

  catch(exception: Neo4jError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = HttpStatus.BAD_REQUEST;
    const errorCode = exception.code || 'Neo4j.UnknownError';
    const message = this.getErrorMessage(exception);

    this.logger.error(`[Neo4j] ${errorCode} - ${message}`);

    response.status(status).json({
      statusCode: status,
      error: 'Neo4j Constraint Violation',
      neo4jCode: errorCode,
      message,
    });
  }

  private getErrorMessage(exception: Neo4jError): string {
    const msg = exception.message;

    return msg;
  }
}
