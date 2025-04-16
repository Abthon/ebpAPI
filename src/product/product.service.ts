import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../common/entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { LoggerService } from '../logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { APIFeatures } from 'src/common/middlewares/api-features';
import { ShopService } from 'src/shop/shop.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private readonly logger: LoggerService,
    private readonly shopService: ShopService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    try {
      // Verify shop exists
      await this.shopService.findOne(createProductDto.shopId);
      
      const product = this.productRepository.create(createProductDto);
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

  async findByShop(shopId: string, queryParams?: FindAllQueryParams) {
    try {
      const customQueryParams = { ...queryParams, filters: { ...queryParams?.filters, shopId } };
      return await new APIFeatures(this.productRepository, customQueryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find products for shop ${shopId}: ${error.message}`);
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
      
      // If shopId is provided, verify shop exists
      if (updateProductDto.shopId) {
        await this.shopService.findOne(updateProductDto.shopId);
      }
      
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