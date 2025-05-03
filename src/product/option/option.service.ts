import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Option } from '../../common/entities/option.entity';
import { Group } from '../../common/entities/group.entity';
import { Combination } from '../../common/entities/combination.entity';
import { CreateOptionDto } from '../dto/create-option.dto';
import { UpdateOptionDto } from '../dto/update-option.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class OptionService {
  constructor(
    @InjectRepository(Option)
    private optionRepository: Repository<Option>,
    @InjectRepository(Group)
    private groupRepository: Repository<Group>,
    @InjectRepository(Combination)
    private combinationRepository: Repository<Combination>,
    private readonly logger: LoggerService,
  ) {}

  async create(createOptionDto: CreateOptionDto): Promise<Option> {
    try {
      const { name, group: groupId } = createOptionDto;
      
      // Find the group
      const group = await this.groupRepository.findOne({ 
        where: { id: groupId },
        relations: {
          options: true,
          product: true
        }
      });
      
      if (!group) {
        throw new NotFoundException(`Group with ID ${groupId} not found`);
      }
      
      // Check if an option with the same name already exists in this group
      if (group.options && group.options.length > 0) {
        const existingOption = group.options.find(option => 
          option.name.toLowerCase() === name.toLowerCase()
        );
        
        if (existingOption) {
          throw new ConflictException(`Option with name '${name}' already exists in this group`);
        }
      }
      
      // Create option
      const option = this.optionRepository.create({
        name,
        group
      });
      
      const savedOption = await this.optionRepository.save(option);
      
      this.logger.log('Option created successfully');
      
      return savedOption;
    } catch (error) {
      this.logger.error('Failed to create option', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams): Promise<{ data: Option[]; count: number; }> {
    try {
      const apiFeatures = new APIFeatures(
        this.optionRepository.createQueryBuilder('option')
          .leftJoinAndSelect('option.group', 'group')
          .leftJoinAndSelect('group.product', 'product'),
        queryParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      const data = result.data;
      const count = result.pagination.totalItems;
      
      this.logger.log('Options fetched successfully');
      
      return { data, count };
    } catch (error) {
      this.logger.error('Failed to fetch options', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams): Promise<Option> {
    try {
      const apiFeatures = new APIFeatures(
        this.optionRepository.createQueryBuilder('option')
          .leftJoinAndSelect('option.group', 'group')
          .leftJoinAndSelect('group.product', 'product'),
        queryParams
      )
        .field();

      const option = await apiFeatures.getOne(id);
      
      if (!option) {
        throw new NotFoundException(`Option with ID ${id} not found`);
      }
      
      this.logger.log('Option fetched successfully');
      
      return option;
    } catch (error) {
      this.logger.error(`Failed to fetch option with ID ${id}`, error);
      throw error;
    }
  }

  async findByGroup(groupId: string): Promise<Option[]> {
    try {
      const options = await this.optionRepository.find({
        where: { group: { id: groupId } },
        relations: { group: true }
      });
      
      this.logger.log('Options fetched by group successfully');
      
      return options;
    } catch (error) {
      this.logger.error(`Failed to fetch options for group with ID ${groupId}`, error);
      throw error;
    }
  }

  async update(id: string, updateOptionDto: UpdateOptionDto): Promise<Option> {
    try {
      const { name, group: groupId } = updateOptionDto;
      
      const option = await this.optionRepository.findOne({ 
        where: { id },
        relations: { group: true }
      });
      
      if (!option) {
        throw new NotFoundException(`Option with ID ${id} not found`);
      }
      
      // Check if option is used in combinations before allowing changes
      if (groupId && groupId !== option.group.id) {
        const combinations = await this.combinationRepository.count({
          where: { option: { id } }
        });
        
        if (combinations > 0) {
          throw new ConflictException(
            'Cannot change the group of an option that is used in combinations'
          );
        }
        
        // Update group if provided and different
        const group = await this.groupRepository.findOne({ 
          where: { id: groupId },
          relations: { options: true }
        });
        
        if (!group) {
          throw new NotFoundException(`Group with ID ${groupId} not found`);
        }
        
        // Check if an option with the same name already exists in the new group
        if (group.options && group.options.length > 0) {
          const nameToCheck = name || option.name;
          const existingOption = group.options.find(opt => 
            opt.id !== id && // Skip the current option
            opt.name.toLowerCase() === nameToCheck.toLowerCase()
          );
          
          if (existingOption) {
            throw new ConflictException(`Option with name '${nameToCheck}' already exists in the target group`);
          }
        }
        
        option.group = group;
      }
      
      // Update name if provided
      if (name) {
        // Check if an option with the new name already exists in this group
        const existingOption = await this.optionRepository.findOne({
          where: {
            name,
            group: { id: option.group.id }
          }
        });
        
        if (existingOption && existingOption.id !== id) {
          throw new ConflictException(`Option with name '${name}' already exists in this group`);
        }
        
        option.name = name;
      }
      
      const updatedOption = await this.optionRepository.save(option);
      
      this.logger.log('Option updated successfully');
      
      return updatedOption;
    } catch (error) {
      this.logger.error(`Failed to update option with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      // Check if option is used in combinations before allowing deletion
      const combinations = await this.combinationRepository.count({
        where: { option: { id } }
      });
      
      if (combinations > 0) {
        throw new ConflictException(
          'Cannot delete an option that is used in combinations'
        );
      }
      
      const result = await this.optionRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Option with ID ${id} not found`);
      }
      
      this.logger.log('Option deleted successfully');
    } catch (error) {
      this.logger.error(`Failed to delete option with ID ${id}`, error);
      throw error;
    }
  }

  async restore(id: string): Promise<Option> {
    try {
      const result = await this.optionRepository.restore(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Deleted option with ID ${id} not found`);
      }
      
      const restoredOption = await this.optionRepository.findOne({ 
        where: { id },
        relations: { group: true }
      });
      
      this.logger.log('Option restored successfully');
      
      return restoredOption;
    } catch (error) {
      this.logger.error(`Failed to restore option with ID ${id}`, error);
      throw error;
    }
  }
}