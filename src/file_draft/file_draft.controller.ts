import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from "@nestjs/common";
import { v4 as uuidv4 } from 'uuid';
import { UserJwtAuthGuard } from "src/common/guard/jwt-auth.guard";
import {
  ApiFindAllQueryParams,
  ApiFindOneQueryParams,
  FindAllQueryParams,
  FindOneQueryParams
} from "src/common/middlewares/api-features.dto";
import { FILE_UPLOAD_KEY, Tmp_Files_Dir, TokenPayload, ValidFolders } from "src/common/constants";
import { CurrentUser } from "src/common/decorators/get-user-decorator";
import { FileDraftService } from "./file_draft.service";
import { fileUpload } from 'src/common/utils/fileupload';
import { DeleteExistingFilesInterceptor, DeleteExistingFolderInterceptor } from "src/common/interceptors/delete-file.interceptor";
import { ApiConsumes } from "@nestjs/swagger";
import { ValidatedFolder } from "src/common/decorators/valid-folder.decorator";

@Controller('file-draft')
export class FileDraftController {
  constructor(private readonly fileDraftService: FileDraftService) {}

  @Post('/:folder')
  @UseGuards(new UserJwtAuthGuard)
  // TODO: Not detected in swagger
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    fileUpload( FILE_UPLOAD_KEY , {
      baseDir: Tmp_Files_Dir,
      subDir: (req) => req.params.folder,
      subSubDir: () => uuidv4(),
    })
  )   
  async create(
    @CurrentUser() user: TokenPayload,
    @UploadedFiles() files: Express.Multer.File[],
    @ValidatedFolder() _: ValidFolders,
    @Req() req: Request
  ) {
    const folderUuid = req['__uploadUuid'];
        
    return await this.fileDraftService.create(user, files, folderUuid);
  }

  @Post(':folder/:uploadId')
  @UseGuards(new UserJwtAuthGuard)
  @UseInterceptors(
    fileUpload( FILE_UPLOAD_KEY, {
      baseDir: Tmp_Files_Dir,
      subDir: (req) => req.params.folder,
      subSubDir: (req) => req.params.uploadId,
    })
  )
  async update(
    @CurrentUser() user: TokenPayload,
    @UploadedFiles() files: Express.Multer.File[],
    @ValidatedFolder() _: ValidFolders,
    @Param('uploadId') uploadId: string
  ) {   
    return await this.fileDraftService.create(user, files, uploadId);
  }

  @ApiFindAllQueryParams()
  @Get()
  async findAll(queryParams?: FindAllQueryParams) {
    return this.fileDraftService.findAll(queryParams);
  }

  @ApiFindOneQueryParams()
  @Get(':id')
  async findOne(@Query() queryParams: FindOneQueryParams, @Param('id') id: string) {
    return this.fileDraftService.findOne(id, queryParams);
  }
  
  @Delete(':folder/:uploadId/:id')
  @UseGuards(UserJwtAuthGuard)
  @UseInterceptors(      
    new DeleteExistingFilesInterceptor({
      baseDir: Tmp_Files_Dir,
      subDir: (req) => req.params.folder,
      subSubDir: (req) => req.params.uploadId,
      filePrefix: (req) => req.params.id,
    })
  )
  async remove(
    @CurrentUser() user: TokenPayload,
    @Param('id') id: string
  ): Promise<void> {
    return this.fileDraftService.remove(id);
  }

  @Delete(':folder/:uploadId')
  @UseGuards(UserJwtAuthGuard)
  @UseInterceptors(
    new DeleteExistingFolderInterceptor({
      baseDir: Tmp_Files_Dir,
      subDir: (req) => req.params.folder,
      subSubDir: (req) => req.params.uploadId,
    })
  )
  async removeAll(
    @CurrentUser() user: TokenPayload,
    @Param('uploadId') id: string,
    @Param('folder') folder: string
  ): Promise<void> {
    return this.fileDraftService.removeAll(id,folder);
  }
}