import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { GroupService } from './group.service';
import { CreateGroupDto } from '../_dto/create-group.dto';
import { UpdateGroupDto } from '../_dto/update-group.dto';
import { UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@ApiTags('Groups')
@Controller('groups')
@ApiBearerAuth()
export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  create(@Body() createGroupDto: CreateGroupDto) {
    return this.groupService.create(createGroupDto);
  }

  @Get()

  findAll(@Query() queryParams: FindAllQueryParams) {
    return this.groupService.findAll(queryParams);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.groupService.findOne(id, queryParams);
  }


  @Patch(':id')
  @UseGuards(UserJwtAuthGuard)
  update(@Param('id') id: string, @Body() updateGroupDto: UpdateGroupDto) {
    return this.groupService.update(id, updateGroupDto);
  }

  @Delete(':id')
  @UseGuards(UserJwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.groupService.remove(id);
  }
}
