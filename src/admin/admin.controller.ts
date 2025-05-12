import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
// import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { AdminService } from './admin.service';
import { ApiFindAllQueryParams, ApiFindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { AdminJwtAuthGuard } from 'src/common/guard/jwt-auth.guard';
import { TokenPayload } from 'src/common/constants';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService
  ) 
  {}

  @Get('me')
  @UseGuards(AdminJwtAuthGuard)
  @ApiFindOneQueryParams()
  async getMe(
    @Query() queryParams,
    @CurrentUser() admin: TokenPayload,
  ) {
    return await this.adminService.findOne(admin.id, queryParams);
  }

  @ApiFindAllQueryParams([
    new AdminJwtAuthGuard()
  ])
  @Get()
  findAll() {
    return this.adminService.findAll();
  }

  @ApiFindOneQueryParams([
    new AdminJwtAuthGuard()
  ])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.adminService.findOne(id);
  }

  @Patch('me')
  @UseGuards(AdminJwtAuthGuard)
  update(
    @CurrentUser() admin: TokenPayload,
    @Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.update(admin.id, updateAdminDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.adminService.remove(id);
  }
}