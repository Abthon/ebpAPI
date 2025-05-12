import * as fs from 'fs';
import * as path from 'path';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';

  interface MoveFolderOptions {
    fromBaseDir: string | ((req: Request) => string);
    toBaseDir: string | ((req: Request) => string);
    subDir: string | ((req: Request) => string);
    subSubDir: string | ((req: Request) => string);
  }

@Injectable()
export class MoveFolderInterceptor implements NestInterceptor {
  constructor(private options: MoveFolderOptions) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req: Request = context.switchToHttp().getRequest();
    const fromBaseDir =
      typeof this.options.fromBaseDir === 'function'
        ? this.options.fromBaseDir(req)
        : this.options.fromBaseDir;
    const toBaseDir =
      typeof this.options.toBaseDir === 'function'
        ? this.options.toBaseDir(req)
        : this.options.toBaseDir;
    const subDir =
      typeof this.options.subDir === 'function'
        ? this.options.subDir(req)
        : this.options.subDir;
    const subSubDir =
      typeof this.options.subSubDir === 'function'
        ? this.options.subSubDir(req)
        : this.options.subSubDir;

    if(subSubDir === undefined) return next.handle();

    const fromPath = path.join(fromBaseDir, subDir, subSubDir);
    const toPath = path.join(toBaseDir, subDir, subSubDir);

    try {
      if (fs.existsSync(fromPath)) {
        fs.mkdirSync(path.dirname(toPath), { recursive: true });
        fs.renameSync(fromPath, toPath);
        console.log(`Moved folder from ${fromPath} to ${toPath}`);
      } else {
        console.warn(`Source folder not found: ${fromPath}`);
      }
    } catch (err) {
      console.error(`Failed to move folder:`, err);
    }

    return next.handle();
  }
}
  
