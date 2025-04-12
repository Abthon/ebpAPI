import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shop } from '../common/entities/shop.entity';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private shopRepository: Repository<Shop>,
    private readonly logger: LoggerService
  ) {}

  async create(userId: string, createShopDto: CreateShopDto): Promise<Shop> {
    try {
      const shop = this.shopRepository.create({
        ...createShopDto,
        userId
      });
      
      return await this.shopRepository.save(shop);
    } catch (error) {
      this.logger.error(`Failed to create shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(userId?: string): Promise<Shop[]> {
    try {
      const query = this.shopRepository.createQueryBuilder('shop');
      
      if (userId) {
        query.where('shop.userId = :userId', { userId });
      }
      
      return await query.getMany();
    } catch (error) {
      this.logger.error(`Failed to find shops: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string, userId?: string): Promise<Shop> {
    try {
      const query = this.shopRepository.createQueryBuilder('shop')
        .where('shop.id = :id', { id });
      
      if (userId) {
        query.andWhere('shop.userId = :userId', { userId });
      }
      
      const shop = await query.getOne();
      
      if (!shop) {
        throw new NotFoundException(`Shop with ID ${id} not found`);
      }
      
      return shop;
    } catch (error) {
      this.logger.error(`Failed to find shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, userId: string, updateShopDto: UpdateShopDto): Promise<Shop> {
    try {
      const shop = await this.findOne(id, userId);
      
      Object.assign(shop, updateShopDto);
      
      return await this.shopRepository.save(shop);
    } catch (error) {
      this.logger.error(`Failed to update shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    try {
      const shop = await this.findOne(id, userId);
      
      await this.shopRepository.remove(shop);
    } catch (error) {
      this.logger.error(`Failed to remove shop: ${error.message}`, error.stack);
      throw error;
    }
  }
} 