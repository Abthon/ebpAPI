import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Group } from '../../common/entities/group.entity';
import { CreateGroupDto } from '../_dto/create-group.dto';
import { UpdateGroupDto } from '../_dto/update-group.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class GroupService {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Group) private groupRepository: Repository<Group>,
  ) {}

  async create(createGroupDto: CreateGroupDto) {
    try {
      const { product: productId, options, ...groupData } = createGroupDto;
      
      const group = this.groupRepository.create(groupData);
      
      group.product = { id: productId } as any;
      
      if (options && options.length > 0) {
        group.options = options.map(option => ({
          name: option.name,
        } as any));
      }
      
      const savedGroup = await this.groupRepository.save(group);
      
      const completeGroup = await this.groupRepository.findOne({
        where: { id: savedGroup.id },
        relations: ['options', 'product']
      });
      
      this.logger.log('Group created successfully');
      return completeGroup;
    } catch (error) {
      this.logger.error('Error creating group', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams) {
    try {
      const result = await new APIFeatures(
        this.groupRepository,
        queryParams
      ).getMany();
      
      this.logger.log('Groups fetched successfully');
      return result;
    } catch (error) {
      this.logger.error('Error fetching groups', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams) {
    try {
      const group = await new APIFeatures(
        this.groupRepository,
        queryParams
      ).getOne(id);
      
      if (!group) {
        throw new NotFoundException(`Group with ID ${id} not found`);
      }
      
      this.logger.log('Group fetched successfully');
      return group;
    } catch (error) {
      this.logger.error(`Error fetching group with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateGroupDto: UpdateGroupDto) {
    try {
      const existingGroup = await this.findOne(id, {});
      
      const { product: productId, options, ...groupData } = updateGroupDto;
      
      const updateData: any = {
        ...groupData
      };
      
      if (productId) {
        updateData.product = { id: productId };
      }
      
      // Update the group
      await this.groupRepository.update(id, updateData);
      
      if (options && options.length > 0) {
        await this.groupRepository
          .createQueryBuilder()
          .relation(Group, 'options')
          .of(id)
          .delete();
          
        await this.groupRepository.update(id, {
          options: options.map(option => ({
            name: option.name
          } as any))
        });
      }
      
      // Fetch updated group with relationships
      const updatedGroup = await this.groupRepository.findOne({
        where: { id },
        relations: ['options', 'product']
      });
      
      this.logger.log(`Group with ID ${id} updated successfully`);
      return updatedGroup;
    } catch (error) {
      this.logger.error(`Error updating group with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const group = await this.findOne(id, {});
      await this.groupRepository.remove(group);
      this.logger.log(`Group with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Error removing group with ID ${id}`, error);
      throw error;
    }
  }

}
