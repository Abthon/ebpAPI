import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';
import { CreateVariantDto } from '../_dto/create-variant.dto';
import { Variant } from 'src/common/entities/variant.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UpdateVariantDto } from '../_dto/update-variant.dto';

@Injectable()
export class VariantService {
  constructor(
    private readonly logger: LoggerService,
    private readonly dataSource: DataSource,
    @InjectRepository(Variant) private variantRepo: Repository<Variant>,
  ) {}

  async create(createVariantDto: CreateVariantDto) {
    try {
      // Logic to create a variant
      const variant = this.variantRepo.create({
        ...createVariantDto,
        product: createVariantDto.product ? { id: createVariantDto.product } as any : undefined,
        combinations: createVariantDto.combinations?.map(c => ({
          id: c.id,
          option: c.option ? { id: c.option } as any : undefined,
        })),
      });
      const savedVariant = await this.variantRepo.save(variant);
      this.logger.log('Variant created successfully');
      return savedVariant;
    } catch (error) {
      this.logger.error('Error creating variant', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams<Variant>): Promise<Variant> {
    try {
      this.logger.log(`Finding variant with ID: ${id}`);
      const variant = await new APIFeatures(this.variantRepo, queryParams).getOne(id);

      if (!variant) {
        this.logger.warn(`Variant not found with ID: ${id}`);
        throw new NotFoundException('User not found');
      }
      this.logger.log(`Variant found with ID: ${id}`);
      return variant;
    } catch (error) {
      this.logger.error(`Error finding variant with ID: ${id} - ${error.message}`);
      throw error;
    }
  }

  async populatedVariant(id: string){
    const variant = await this.dataSource
      .getRepository(Variant)
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.combinations', 'c')
      .leftJoinAndSelect('c.option', 'o')
      .leftJoinAndSelect('o.group', 'g')
      .leftJoinAndSelect('v.product', 'p')
      .where('v.id = :id', { id })
      .getOne();
    return variant
  }

  async findAll(queryParams?: FindAllQueryParams<Variant>) {
    try {
      this.logger.log(`Finding all variants with query params: ${JSON.stringify(queryParams)}`);
      const variants = await new APIFeatures(this.variantRepo, queryParams).getMany();
      this.logger.log(`Found variants`);
      return variants;
    } catch (error) {
      this.logger.error(`Error finding all variants: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateVarantDto: UpdateVariantDto) {
    try {
      const shop = await this.findOne(id);
      
      Object.assign(shop, updateVarantDto);
      
      return await this.variantRepo.save(shop);
    } catch (error) {
      this.logger.error(`Failed to update shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string) {
    try {
    this.logger.log(`Removing variant with ID: ${id}`);
    const variant = await this.findOne(id);
   
      await this.variantRepo.remove(variant);
      this.logger.log(`Variant removed with ID: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to remove variant: ${error.message}`, error.stack);
      throw error;
    }
  }

}