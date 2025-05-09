import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warranty } from '../../common/entities/warranty.entity';
import { CreateWarrantyDto } from '../_dto/create-warranty.dto';
import { UpdateWarrantyDto } from '../_dto/update-warranty.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class WarrantyService {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Warranty) private warrantyRepository: Repository<Warranty>,
  ) {}

  async create(createWarrantyDto: CreateWarrantyDto) {
    try {
      // Extract the product ID
      const { product: productId, ...warrantyData } = createWarrantyDto;

      // Create warranty entity - TypeORM automatically maps matching properties
      const warranty = this.warrantyRepository.create(warrantyData);
      
      // Handle the relationship separately
      warranty.product = { id: productId } as any;
      
      const savedWarranty = await this.warrantyRepository.save(warranty);
      
      this.logger.log('Warranty created successfully');
      return savedWarranty;
    } catch (error) {
      this.logger.error('Error creating warranty', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams) {
    try {
      const result = await new APIFeatures(
        this.warrantyRepository,
        queryParams
      ).getMany();
      
      this.logger.log('Warranties fetched successfully');
      return result;
    } catch (error) {
      this.logger.error('Error fetching warranties', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams) {
    try {
      const warranty = await new APIFeatures(
        this.warrantyRepository,
        queryParams
      ).getOne(id);
      
      if (!warranty) {
        throw new NotFoundException(`Warranty with ID ${id} not found`);
      }
      
      this.logger.log('Warranty fetched successfully');
      return warranty;
    } catch (error) {
      this.logger.error(`Error fetching warranty with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateWarrantyDto: UpdateWarrantyDto) {
    try {
      const warranty = await this.findOne(id, {});
      
      // Extract the product ID
      const { product: productId, ...warrantyData } = updateWarrantyDto;
      
      // Update properties - TypeORM merges matching properties
      Object.assign(warranty, warrantyData);
      
      // Handle the relationship separately if provided
      if (productId) {
        warranty.product = { id: productId } as any;
      }
      
      const updatedWarranty = await this.warrantyRepository.save(warranty);
      
      this.logger.log(`Warranty with ID ${id} updated successfully`);
      return updatedWarranty;
    } catch (error) {
      this.logger.error(`Error updating warranty with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const warranty = await this.findOne(id, {});
      
      await this.warrantyRepository.remove(warranty);
      
      this.logger.log(`Warranty with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Error removing warranty with ID ${id}`, error);
      throw error;
    }
  }
}
