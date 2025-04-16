import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Announcement } from '../common/entities/announcement.entity';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { LoggerService } from '../logger/logger.service';
import { ShopService } from '../shop/shop.service';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { APIFeatures } from 'src/common/middlewares/api-features';

@Injectable()
export class AnnouncementService {
  constructor(
    @InjectRepository(Announcement)
    private announcementRepository: Repository<Announcement>,
    private readonly logger: LoggerService,
    private readonly shopService: ShopService,
  ) {}

  async create(userId: string, createAnnouncementDto: CreateAnnouncementDto): Promise<Announcement> {
    try {
      // If shop ID is provided, verify shop exists
      if (createAnnouncementDto.shopId) {
        await this.shopService.findOne(createAnnouncementDto.shopId);
      }
      
      const announcement = this.announcementRepository.create({
        ...createAnnouncementDto,
        createdBy: userId,
      });
      
      return await this.announcementRepository.save(announcement);
    } catch (error) {
      this.logger.error(`Failed to create announcement: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.announcementRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find announcements: ${error.message}`);
      throw error;
    }
  }

  async findByShop(shopId: string, queryParams?: FindAllQueryParams) {
    try {
      // Verify shop exists
      await this.shopService.findOne(shopId);
      
      const customQueryParams = { 
        ...queryParams, 
        filters: { 
          ...queryParams?.filters, 
          shopId 
        } 
      };
      
      return await new APIFeatures(this.announcementRepository, customQueryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find announcements for shop ${shopId}: ${error.message}`);
      throw error;
    }
  }

  async findGlobal(queryParams?: FindAllQueryParams) {
    try {
      const customQueryParams = { 
        ...queryParams, 
        filters: { 
          ...queryParams?.filters, 
          isGlobal: true 
        } 
      };
      
      return await new APIFeatures(this.announcementRepository, customQueryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find global announcements: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Announcement> {
    try {
      const announcement = await new APIFeatures(this.announcementRepository, queryParams).getOne(id);
      if (!announcement) {
        throw new NotFoundException(`Announcement with ID ${id} not found`);
      }
      return announcement;
    } catch (error) {
      this.logger.error(`Failed to find announcement: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateAnnouncementDto: UpdateAnnouncementDto): Promise<Announcement> {
    try {
      const announcement = await this.findOne(id);
      
      // If shop ID is provided, verify shop exists
      if (updateAnnouncementDto.shopId) {
        await this.shopService.findOne(updateAnnouncementDto.shopId);
      }
      
      Object.assign(announcement, updateAnnouncementDto);
      
      return await this.announcementRepository.save(announcement);
    } catch (error) {
      this.logger.error(`Failed to update announcement: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const announcement = await this.findOne(id);
      
      await this.announcementRepository.remove(announcement);
    } catch (error) {
      this.logger.error(`Failed to remove announcement: ${error.message}`, error.stack);
      throw error;
    }
  }
} 