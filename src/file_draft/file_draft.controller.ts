import {
  BadRequestException,
  Body,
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
import { AdminJwtAuthGuard, UserJwtAuthGuard } from "src/common/guard/jwt-auth.guard";
import {
  ApiFindAllQueryParams,
  ApiFindOneQueryParams,
  FindAllQueryParams,
  FindOneQueryParams
} from "src/common/middlewares/api-features.dto";
import { FILE_UPLOAD_KEY, Tmp_Files_Dir, TokenPayload, UserTypes, ValidFolders } from "src/common/constants";
import { CurrentUser } from "src/common/decorators/get-user-decorator";
import { FileDraftService } from "./file_draft.service";
import { fileUpload } from 'src/common/utils/fileupload';
import { DeleteExistingFilesInterceptor, DeleteExistingFolderInterceptor } from "src/common/interceptors/delete-file.interceptor";
import { ApiConsumes, ApiProperty } from "@nestjs/swagger";
import { ValidatedFolder } from "src/common/decorators/valid-folder.decorator";
import { DynamicGuards } from "src/common/decorators/dynamic-guard.decorator";
import { IsNotEmpty, IsUUID, IsOptional } from "class-validator";


// export class bodyDTO {
//   @ApiProperty({
//     description: 'user UUID',
//     example: '123e4567-e89b-12d3-a456-426614174000'
//   })
//   @IsOptional()
//   @IsUUID()
//   user?: string;
// }

@Controller('file-draft')
export class FileDraftController {
  constructor(private readonly fileDraftService: FileDraftService) {}

  @Post('/:folder')
  @DynamicGuards(
    new UserJwtAuthGuard(),
    new AdminJwtAuthGuard(),
  )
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
    // @Body() body: bodyDTO,
    @Req() req: Request
  ) {
    const folderUuid = req['__uploadUuid'];

  // let effectiveUser: TokenPayload = tokenPayload;
  // console.log({effectiveUser})
  // console.log({body})
  // // If admin, optionally allow overriding user
  // if (tokenPayload.type === UserTypes.ADMIN && body?.user) {
  //   try {
  //     // user might be a JSON string in multipart/form-data
  //     const effectiveUser = (body.user);
  //     // console.log({parsedUser})
  //     // You may want to validate or transform it further here
  //     // effectiveUser = { ...parsedUser };
  //   } catch (err) {
  //     throw new BadRequestException('Invalid user format. Must be JSON string.');
  //   }
  // }

        
    // return await this.fileDraftService.create(effectiveUser, files, folderUuid);
    return await this.fileDraftService.create(user, files, folderUuid);
  }

  @Post(':folder/:uploadId')
  @DynamicGuards(
    new UserJwtAuthGuard(),
    new AdminJwtAuthGuard(),
  )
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
  @DynamicGuards(
    new UserJwtAuthGuard(),
    new AdminJwtAuthGuard(),
  )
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
  @DynamicGuards(
    new UserJwtAuthGuard(),
    new AdminJwtAuthGuard(),
  )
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