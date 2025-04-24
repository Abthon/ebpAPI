import { PartialType } from '@nestjs/swagger';
import { CreateFileDraftDto } from './create-file_draft.dto';

export class UpdateFileDraftDto extends PartialType(CreateFileDraftDto) {}
