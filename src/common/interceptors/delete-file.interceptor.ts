import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import * as fs from 'fs';
  import * as path from 'path';
  import { Request } from 'express';

  interface DeleteDraftFilesOptions {
    baseDir: string | ((req: Request) => string);
    subDir: string | ((req: Request) => string);
    subSubDir?: string | ((req: Request) => string);
    filePrefix?: string | ((req: Request) => string);
  }
  
  @Injectable()
  export class DeleteExistingFilesInterceptor implements NestInterceptor {
    constructor(private options: DeleteDraftFilesOptions) {}
  
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      const req: Request = context.switchToHttp().getRequest();
  
      const baseDir =
        typeof this.options.baseDir === 'function'
          ? this.options.baseDir(req)
          : this.options.baseDir;
      const subDir =
        typeof this.options.subDir === 'function'
          ? this.options.subDir(req)
          : this.options.subDir;
          if (!req['uploadUuid']) {
            req['uploadUuid'] = typeof this.options.subSubDir === 'function'
              ? this.options.subSubDir(req)
              : this.options.subSubDir;
          }
          const subSubDir = req['uploadUuid'];
      const filePrefix =
        typeof this.options.filePrefix === 'function'
          ? this.options.filePrefix(req)
          : this.options.filePrefix;
  
          console.log("file prefix: ", filePrefix)
      const targetDir = path.join(baseDir, subDir, subSubDir);
  
      if (fs.existsSync(targetDir)) {
        const allFiles = fs.readdirSync(targetDir);
        for (const file of allFiles) {
          if (file.startsWith(`${filePrefix}`)) {
            fs.unlinkSync(path.join(targetDir, file));
            console.log('Deleted file:', file);
          }
        }
      } else {
        console.log('Directory does not exist:', targetDir);
      }
  
      return next.handle();
    }
  }

  @Injectable()
  export class DeleteExistingFolderInterceptor implements NestInterceptor {
    constructor(private options: DeleteDraftFilesOptions) {}
  
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      const req: Request = context.switchToHttp().getRequest();
  
      const baseDir =
        typeof this.options.baseDir === 'function'
          ? this.options.baseDir(req)
          : this.options.baseDir;
      const subDir =
        typeof this.options.subDir === 'function'
          ? this.options.subDir(req)
          : this.options.subDir;
      const subSubDir =
        typeof this.options.subSubDir === 'function'
          ? this.options.subSubDir(req)
          : this.options.subSubDir;
  
      const targetDir = path.join(baseDir, subDir, subSubDir);
  
      if (fs.existsSync(targetDir)) {
        fs.rmSync(targetDir, { recursive: true, force: true });
        console.log('Deleted directory:', targetDir);
      } else {
        console.log('Directory does not exist:', targetDir);
      }
  
      return next.handle();
    }
  }