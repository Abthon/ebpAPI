import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiFindAllQueryParams, ApiFindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { CurrentUser } from 'src/common/decorators/get-user-decorator';
import { TokenPayload } from 'src/common/constants';
import { AdminJwtAuthGuard, UserJwtAuthGuard } from 'src/common/guard/jwt-auth.guard';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
  
  @Get('me')
  @UseGuards(UserJwtAuthGuard)
  @ApiFindOneQueryParams()
  async getMe(
    @Query() queryParams,
    @CurrentUser() user: TokenPayload,
  ) {
    return await this.userService.findOne(user.id, queryParams);
  }

  @ApiFindOneQueryParams([
    new AdminJwtAuthGuard()
  ])  
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @ApiFindOneQueryParams([
    new AdminJwtAuthGuard()
  ])
  @ApiFindOneQueryParams()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
