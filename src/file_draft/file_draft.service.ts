import * as fs from 'fs';
import * as path from 'path';
import { Injectable, NotFoundException} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { TokenPayload } from "src/common/constants";
import { FileDraft } from "src/common/entities/file_draft.entity";
import { APIFeatures } from "src/common/middlewares/api-features";
import { FindAllQueryParams, FindOneQueryParams } from "src/common/middlewares/api-features.dto";
import { LoggerService } from "src/logger/logger.service";
import { Repository } from "typeorm";
import { UserTypes } from 'src/common/constants';


@Injectable()
export class FileDraftService {
    constructor(
        @InjectRepository(FileDraft)
        private fileDraftRepository: Repository<FileDraft>,
        private readonly logger: LoggerService,
    ) {}

    async create(
      user: TokenPayload,
      files: Express.Multer.File[],
      folderUuid: string
    ): Promise<FileDraft[]> {
      try {
        const savedDrafts: FileDraft[] = [];
    
        for (const file of files ?? []) {
          const fileDraft = this.fileDraftRepository.create({
            image: '',
            uploadUuid: folderUuid,
            user: user.type == UserTypes.USER ? user : null,
            admin: user.type == UserTypes.ADMIN ? user : null,
          });

          const savedDraft = await this.fileDraftRepository.save(fileDraft);
          const draftId = savedDraft.id;
    
          const dirname = path.dirname(file.path);
          const ext = path.extname(file.originalname);
          const newFilename = `${draftId}${ext}`;
          const newPath = path.join(dirname, newFilename);
          const dbPath = path.join(folderUuid, newFilename);         

          fs.renameSync(file.path, newPath);

          savedDraft.image = dbPath;
          await this.fileDraftRepository.save(savedDraft);

          savedDrafts.push(savedDraft);
        }
    
        return savedDrafts;
      } catch (error) {
        this.logger.error(`Failed to create file drafts: ${error.message}`, error.stack);
        throw error;
      }
    }

    async findAll(queryParams?: FindAllQueryParams) {
        try {
        return await new APIFeatures(this.fileDraftRepository, queryParams).getMany();
        } catch (error) {
        this.logger.error(`Failed to find file drafts: ${error.message}`);
        throw error;
        }
    }

    async findOne(id: string, queryParams?: FindOneQueryParams): Promise<FileDraft> {
        try {
        const fileDraft = await new APIFeatures(this.fileDraftRepository, queryParams).getOne(id);
        if (!fileDraft) {
            throw new NotFoundException(`File draft with ID ${id} not found`);
        }
        console.log("FileDraft: ", fileDraft)
        return fileDraft;
        } catch (error) {
        this.logger.error(`Failed to find file draft: ${error.message}`);
        throw error;
        }
    }

    async remove(id: string): Promise<void> {
        try {
        const fileDraft = await this.findOne(id);

        if (!fileDraft) {
          throw new NotFoundException(`Draft ${id} not found`);
        }
  
        await this.fileDraftRepository.remove(fileDraft);
        } catch (error) {
        this.logger.error(`Failed to remove file draft: ${error.message}`, error.stack);
        throw error;
        }
    }
    
    async removeAll(uploadUuid: string, folder: string): Promise<void> {
      try {
        const fileDrafts = await this.fileDraftRepository.find({
          where: { uploadUuid: uploadUuid },
        });
    
        if (!fileDrafts || fileDrafts.length === 0) {
          throw new NotFoundException(`No file drafts found for folder ${uploadUuid}`);
        }
    
        await this.fileDraftRepository.remove(fileDrafts);
      } catch (error) {
        this.logger.error(`Failed to remove file drafts: ${error.message}`, error.stack);
        throw error;
      }
    }    
}