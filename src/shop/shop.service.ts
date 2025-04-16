import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shop } from '../common/entities/shop.entity';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { LoggerService } from '../logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { APIFeatures } from 'src/common/middlewares/api-features';
import { TokenPayload } from 'src/common/constants';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private shopRepository: Repository<Shop>,
    private readonly logger: LoggerService
  ) {}

  async create(user: TokenPayload, createShopDto: CreateShopDto): Promise<Shop> {
    try {

      const shop = this.shopRepository.create({
        ...createShopDto,
        user:{id:user.id}
      });
      return await this.shopRepository.save(shop);
    } catch (error) {
      this.logger.error(`Failed to create shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.shopRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find shops: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Shop> {
    try {
      const shop = await new APIFeatures(this.shopRepository, queryParams).getOne(id);
      if (!shop) {
        throw new NotFoundException(`Shop with ID ${id} not found`);
      }
      return shop;
    } catch (error) {
      this.logger.error(`Failed to find shop: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateShopDto: Partial<Shop>): Promise<Shop> {
    try {
      const shop = await this.findOne(id);
      
      Object.assign(shop, updateShopDto);
      
      return await this.shopRepository.save(shop);
    } catch (error) {
      this.logger.error(`Failed to update shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const shop = await this.findOne(id);
      
      await this.shopRepository.remove(shop);
    } catch (error) {
      this.logger.error(`Failed to remove shop: ${error.message}`, error.stack);
      throw error;
    }
  }
} 