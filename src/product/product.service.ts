import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../common/entities/product.entity';
import { Group } from '../common/entities/group.entity';
import { Option } from '../common/entities/option.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { LoggerService } from '../logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';
import { APIFeatures } from '../common/middlewares/api-features';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Group)
    private groupRepository: Repository<Group>,
    private readonly logger: LoggerService,
    // private readonly shopService: ShopService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    try {
      // Create product with basic properties
      const product = this.productRepository.create({
        ...createProductDto,
        shop: { id: createProductDto?.shop }, 
        ...(createProductDto.category && { category: { id: createProductDto.category } }),
      });
      return await this.productRepository.save(product);
    } catch (error) {
      this.logger.error(`Failed to create product: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.productRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find products: ${error.message}`);
      throw error;
    }
  }


  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Product> {
    try {
      const product = await new APIFeatures(this.productRepository, queryParams).getOne(id);
      if (!product) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      return product;
    } catch (error) {
      this.logger.error(`Failed to find product: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    try {
      const product = await this.findOne(id);
      
      Object.assign(product, updateProductDto);
      
      return await this.productRepository.save(product);
    } catch (error) {
      this.logger.error(`Failed to update product: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const product = await this.findOne(id);
      
      await this.productRepository.remove(product);
    } catch (error) {
      this.logger.error(`Failed to remove product: ${error.message}`, error.stack);
      throw error;
    }
  }
} 