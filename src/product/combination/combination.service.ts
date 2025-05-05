import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Combination } from '../../common/entities/combination.entity';
import { Option } from '../../common/entities/option.entity';
import { Variant } from '../../common/entities/variant.entity';
import { CreateCombinationDto } from '../_dto/create-combination.dto';
import { UpdateCombinationDto } from '../_dto/update-combination.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class CombinationService {
  constructor(
    @InjectRepository(Combination)
    private combinationRepository: Repository<Combination>,
    @InjectRepository(Option)
    private optionRepository: Repository<Option>,
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    private readonly logger: LoggerService,
  ) {}

  async create(createCombinationDto: CreateCombinationDto): Promise<Combination> {
    try {
      const { option: optionId, variant: variantId } = createCombinationDto;
      
      // Find the option
      const option = await this.optionRepository.findOne({ 
        where: { id: optionId },
        relations: { group: true }
      });
      
      if (!option) {
        throw new NotFoundException(`Option with ID ${optionId} not found`);
      }
      
      // Find the variant
      const variant = await this.variantRepository.findOne({ 
        where: { id: variantId },
        relations: { 
          combinations: {
            option: {
              group: true
            }
          },
          product: true
        }
      });
      
      if (!variant) {
        throw new NotFoundException(`Variant with ID ${variantId} not found`);
      }
      
      // Check if combination with this option's group already exists for this variant
      // A variant should only have one option from each group
      if (variant.combinations && variant.combinations.length > 0) {
        const existingGroupOption = variant.combinations.find(comb => 
          comb.option?.group?.id === option.group?.id
        );
        
        if (existingGroupOption) {
          throw new ConflictException(
            `Variant already has an option from the same group`
          );
        }
      }
      
      // Create combination
      const combination = this.combinationRepository.create({
        option,
        variant
      });
      
      const savedCombination = await this.combinationRepository.save(combination);
      
      this.logger.log('Combination created successfully');
      
      return savedCombination;
    } catch (error) {
      this.logger.error('Failed to create combination', error);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams): Promise<{ data: Combination[]; count: number; }> {
    try {
      const apiFeatures = new APIFeatures(
        this.combinationRepository.createQueryBuilder('combination')
          .leftJoinAndSelect('combination.option', 'option')
          .leftJoinAndSelect('option.group', 'group')
          .leftJoinAndSelect('combination.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'product'),
        queryParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      const data = result.data;
      const count = result.pagination.totalItems;
      
      this.logger.log('Combinations fetched successfully');
      
      return { data, count };
    } catch (error) {
      this.logger.error('Failed to fetch combinations', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Combination> {
    try {
      const apiFeatures = new APIFeatures(
        this.combinationRepository.createQueryBuilder('combination')
          .leftJoinAndSelect('combination.option', 'option')
          .leftJoinAndSelect('option.group', 'group')
          .leftJoinAndSelect('combination.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'product'),
        queryParams
      )
        .field();

      const combination = await apiFeatures.getOne(id);
      
      if (!combination) {
        throw new NotFoundException(`Combination with ID ${id} not found`);
      }
      
      this.logger.log('Combination fetched successfully');
      
      return combination;
    } catch (error) {
      this.logger.error(`Failed to fetch combination with ID ${id}`, error);
      throw error;
    }
  }

  async findByVariant(variantId: string): Promise<Combination[]> {
    try {
      const combinations = await this.combinationRepository.find({
        where: { variant: { id: variantId } },
        relations: {
          option: {
            group: true
          },
          variant: true
        }
      });
      
      this.logger.log('Combinations fetched by variant successfully');
      
      return combinations;
    } catch (error) {
      this.logger.error(`Failed to fetch combinations for variant with ID ${variantId}`, error);
      throw error;
    }
  }

  async update(id: string, updateCombinationDto: UpdateCombinationDto): Promise<Combination> {
    try {
      const { option: optionId, variant: variantId } = updateCombinationDto;
      
      const combination = await this.combinationRepository.findOne({ 
        where: { id },
        relations: {
          option: {
            group: true
          },
          variant: {
            combinations: {
              option: {
                group: true
              }
            }
          }
        }
      });
      
      if (!combination) {
        throw new NotFoundException(`Combination with ID ${id} not found`);
      }
      
      // Update option if provided
      if (optionId && optionId !== combination.option.id) {
        const option = await this.optionRepository.findOne({ 
          where: { id: optionId },
          relations: { group: true }
        });
        
        if (!option) {
          throw new NotFoundException(`Option with ID ${optionId} not found`);
        }
        
        // Check if the variant already has an option from the same group
        if (combination.variant.combinations && combination.variant.combinations.length > 0) {
          const existingGroupOption = combination.variant.combinations.find(comb => 
            comb.id !== id && // Skip the current combination
            comb.option?.group?.id === option.group?.id
          );
          
          if (existingGroupOption) {
            throw new ConflictException(
              `Variant already has an option from the same group`
            );
          }
        }
        
        combination.option = option;
      }
      
      // Update variant if provided
      if (variantId && variantId !== combination.variant.id) {
        const variant = await this.variantRepository.findOne({ 
          where: { id: variantId },
          relations: { 
            combinations: {
              option: {
                group: true
              }
            },
            product: true
          }
        });
        
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        
        // Check if the new variant already has an option from the same group
        if (variant.combinations && variant.combinations.length > 0) {
          const existingGroupOption = variant.combinations.find(comb => 
            comb.option?.group?.id === combination.option?.group?.id
          );
          
          if (existingGroupOption) {
            throw new ConflictException(
              `Variant already has an option from the same group`
            );
          }
        }
        
        combination.variant = variant;
      }
      
      const updatedCombination = await this.combinationRepository.save(combination);
      
      this.logger.log('Combination updated successfully');
      
      return updatedCombination;
    } catch (error) {
      this.logger.error(`Failed to update combination with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.combinationRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Combination with ID ${id} not found`);
      }
      
      this.logger.log('Combination deleted successfully');
    } catch (error) {
      this.logger.error(`Failed to delete combination with ID ${id}`, error);
      throw error;
    }
  }

  async restore(id: string): Promise<Combination> {
    try {
      const result = await this.combinationRepository.restore(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Deleted combination with ID ${id} not found`);
      }
      
      const restoredCombination = await this.combinationRepository.findOne({ where: { id } });
      
      this.logger.log('Combination restored successfully');
      
      return restoredCombination;
    } catch (error) {
      this.logger.error(`Failed to restore combination with ID ${id}`, error);
      throw error;
    }
  }
}
