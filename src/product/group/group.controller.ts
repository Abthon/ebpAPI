import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { GroupService } from './group.service';
import { CreateGroupDto } from '../_dto/create-group.dto';
import { UpdateGroupDto } from '../_dto/update-group.dto';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from '../../common/guard/jwt-auth.guard';
import { FindAllQueryParams, FindOneQueryParams, ApiFindAllQueryParams, ApiFindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { NonGetGuard } from 'src/common/guard/non-get.guard';
import { ShopOwnerGuard } from 'src/common/guard/shopOwner.guard';
import { DynamicGuards } from 'src/common/decorators/dynamic-guard.decorator';

@Controller(':prodId/groups')
@DynamicGuards(
  NonGetGuard(AdminJwtAuthGuard),
  NonGetGuard(UserJwtAuthGuard),
  NonGetGuard(ShopOwnerGuard)
)
export class GroupController {
  constructor(private readonly groupService: GroupService) {}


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

  @Post()
  create(@Body() createGroupDto: CreateGroupDto) {
    return this.groupService.create(createGroupDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGroupDto: UpdateGroupDto) {
    return this.groupService.update(id, updateGroupDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.groupService.remove(id);
  }
}
