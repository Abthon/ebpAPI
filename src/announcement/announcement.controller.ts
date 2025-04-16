import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UserJwtAuthGuard, AdminJwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/get-user-decorator';
import { TokenPayload } from '../common/constants';
import { Announcement } from '../common/entities/announcement.entity';
import { ApiFindAllQueryParams, ApiFindOneQueryParams, FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';

@ApiTags('announcements')
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  @UseGuards(AdminJwtAuthGuard)
  async create(
    @CurrentUser() user: TokenPayload,
    @Body() createAnnouncementDto: CreateAnnouncementDto
  ) {
    return this.announcementService.create(user.id, createAnnouncementDto);
  }

  @ApiFindAllQueryParams()
  @Get()
  async findAll(@Query() queryParams: FindAllQueryParams) {
    return this.announcementService.findAll(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('global')
  async findGlobal(@Query() queryParams: FindAllQueryParams) {
    return this.announcementService.findGlobal(queryParams);
  }

  @ApiFindAllQueryParams()
  @Get('shop/:shopId')
  async findByShop(
    @Param('shopId') shopId: string,
    @Query() queryParams: FindAllQueryParams
  ) {
    return this.announcementService.findByShop(shopId, queryParams);
  }

  @ApiFindOneQueryParams()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Query() queryParams: FindOneQueryParams
  ) {
    return this.announcementService.findOne(id, queryParams);
  }

  @Patch(':id')
  @UseGuards(AdminJwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateAnnouncementDto: UpdateAnnouncementDto
  ) {
    return this.announcementService.update(id, updateAnnouncementDto);
  }

  @Delete(':id')
  @UseGuards(AdminJwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.announcementService.remove(id);
  }
} 