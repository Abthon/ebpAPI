import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from '../../common/entities/tag.entity';
import { CreateTagDto } from '../_dto/create-tag.dto';
import { UpdateTagDto } from '../_dto/update-tag.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class TagService {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Tag) private tagRepository: Repository<Tag>,
  ) {}

  async create(createTagDto: CreateTagDto) {
    try {
      // Extract product ID and other data
      const { product: productId, ...tagData } = createTagDto;
      
      // Create tag entity
      const tag = this.tagRepository.create(tagData);
      
      // Handle relationship
      tag.product = { id: productId } as any;
      
      const savedTag = await this.tagRepository.save(tag);
      
      this.logger.log('Tag created successfully');
      return savedTag;
    } catch (error) {
      this.logger.error('Error creating tag', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams) {
    try {
      const result = await new APIFeatures(
        this.tagRepository,
        queryParams
      ).getMany();
      
      this.logger.log('Tags fetched successfully');
      return result;
    } catch (error) {
      this.logger.error('Error fetching tags', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams) {
    try {
      const tag = await new APIFeatures(
        this.tagRepository,
        queryParams
      ).getOne(id);
      
      if (!tag) {
        throw new NotFoundException(`Tag with ID ${id} not found`);
      }
      
      this.logger.log('Tag fetched successfully');
      return tag;
    } catch (error) {
      this.logger.error(`Error fetching tag with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateTagDto: UpdateTagDto) {
    try {
      const tag = await this.findOne(id, {});
      
      // Extract product ID and other data
      const { product: productId, ...tagData } = updateTagDto;
      
      // Apply updates to tag entity
      Object.assign(tag, tagData);
      
      // Handle relationship if provided
      if (productId) {
        tag.product = { id: productId } as any;
      }
      
      const updatedTag = await this.tagRepository.save(tag);
      
      this.logger.log(`Tag with ID ${id} updated successfully`);
      return updatedTag;
    } catch (error) {
      this.logger.error(`Error updating tag with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const tag = await this.findOne(id, {});
      
      await this.tagRepository.remove(tag);
      
      this.logger.log(`Tag with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Error removing tag with ID ${id}`, error);
      throw error;
    }
  }
}
