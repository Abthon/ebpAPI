import { IsUUID } from 'class-validator';

export class CreateCombinationDto {
  @IsUUID()
  option:string;
}
