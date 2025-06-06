import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoggerService } from 'src/logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { User } from 'src/common/entities/user.entity';
import { APIFeatures } from 'src/common/middlewares/api-features';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UserService {

  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(User) private userRepo: Repository<User>,
  ){}


  async create(data: Partial<User>): Promise<User> {
    try {
      this.logger.log(`Creating user with data: ${JSON.stringify(data)}`);
      const user = this.userRepo.create({
        ...data,
      });
      const savedUser = await this.userRepo.save(user);
      this.logger.log(`User created with ID: ${savedUser.id}`);
      return savedUser;
    } catch (error) {
      this.logger.error(`Error creating user: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams<User>): Promise<User> {
    try {
      this.logger.log(`Finding user with ID: ${id}`);
      const user = await new APIFeatures(this.userRepo, queryParams).getOne(id);

      if (!user) {
        this.logger.warn(`User not found with ID: ${id}`);
        throw new NotFoundException('User not found');
      }
      this.logger.log(`User found with ID: ${id}`);
      return user;
    } catch (error) {
      this.logger.error(`Error finding user with ID: ${id} - ${error.message}`);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams<User>): Promise<User[]> {
    try {
      this.logger.log(`Finding all users with query params: ${JSON.stringify(queryParams)}`);
      const users = await new APIFeatures(this.userRepo, 
        queryParams
        // 
        // {
        // options: {
        //   select: {id:true},
        //   relations: ['shops'],
        //   where: {
        //     id: 'cb9bf963-cfc7-4928-9d9c-a87b9c4aa126'
        //   },
        // },
      // }
    ).getMany();
      this.logger.log(`Found users`);
      return users.data;
    } catch (error) {
      this.logger.error(`Error finding all users: ${error.message}`);
      throw error;
    }
  }

  getRepository(): Repository<User> {
    return this.userRepo;
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
