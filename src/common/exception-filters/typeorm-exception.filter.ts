import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
  ExecutionContext,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from 'src/logger/logger.service';
import { TypeORMError } from 'typeorm';
import { getHttpStatusMessage } from '../utils/getHttpStatusMessage';

@Catch(TypeORMError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logger: LoggerService
  ){}
    catch(exception: TypeORMError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();    

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';

    // Specific error handling for TypeORM
    if (exception.message.includes('No metadata for')) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Entity metadata not found. Please check your entities and configurations.';
    } else if (exception.message.includes('Duplicate entry')) {
      const duplicateValue = exception.message.split("'")[1]; // Extract the duplicate value

      status = HttpStatus.CONFLICT;
      message = `A record with the value '${duplicateValue}' already exists. Please ensure the value is unique.`;    
    } else if (exception.message.includes('Cannot add or update a child row')) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Foreign key constraint violation. Ensure referenced data exists.';
    } else if (exception.message.includes('null value in column')) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Null value constraint violation. Ensure required fields are provided.';
    } else if (exception.message.includes('value too long for column')) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Value too long for a column. Check the data length and try again.';
    }else if (exception.message.includes('Unknown column')) {
      const field = exception.message.split("'")[1].split("."); // Extract the field from the error message
      status = HttpStatus.BAD_REQUEST;
      message = `The field '${field[1]}' does not exist on the ${field[0]} table. Please check your query parameters or database schema.`;
    }
    console.log({host})
    // Log the error details
    this.logger.captureRequestContext(host as ExecutionContext, TypeOrmExceptionFilter.name)
    this.logger.error(
      `Database Error: thrown for ${request.method} ${request.url} ${message}`,
      exception,
    );

    // Prepare error response
    const errorDetails = {
      error: getHttpStatusMessage(status),
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
    };

    // Send response
    response.status(status).json(errorDetails);
  }
}
