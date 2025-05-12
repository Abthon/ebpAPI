import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Option } from '../../common/entities/option.entity';
import { Group } from '../../common/entities/group.entity';
import { Combination } from '../../common/entities/combination.entity';
import { CreateOptionDto } from '../_dto/create-option.dto';
import { UpdateOptionDto } from '../_dto/update-option.dto';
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
      
      if (group.options && group.options.length > 0) {
        const existingOption = group.options.find(option => 
          option.name.toLowerCase() === name.toLowerCase()
        );
        
        if (existingOption) {
          throw new ConflictException(`Option with name '${name}' already exists in this group`);
        }
      }
      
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

  async findAll(queryParams?: FindAllQueryParams): Promise<{ data: Option[]; count: number; }> {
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

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Option> {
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


  async update(id: string, updateOptionDto: UpdateOptionDto): Promise<Option> {
    try {
      const option = await this.optionRepository.findOne({ 
        where: { id },
        relations: { group: true }
      });
      
      // TODO: MAKE name unique in the ENTITY FOR A SPECIFIC PRODUCT
      const updatedOption = await this.optionRepository.save(updateOptionDto);
      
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
      // TODO: MAKE INTO REMOVE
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

}