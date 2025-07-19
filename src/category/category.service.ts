import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../common/entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { LoggerService } from '../logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from 'src/common/middlewares/api-features.dto';
import { APIFeatures } from 'src/common/middlewares/api-features';
import { FileDraft } from 'src/common/entities/file_draft.entity';
import { ValidFolders } from 'src/common/constants';

import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(FileDraft) 
    private  fileDraftRepository: Repository<FileDraft>,
    private readonly logger: LoggerService
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      // If parent category is provided, verify it exists
      if (createCategoryDto.parentCategoryId) {
        await this.findOne(createCategoryDto.parentCategoryId);
      }
      let draftFiles:any = null
    
      if(createCategoryDto.uploadUuid){

        draftFiles = await this.fileDraftRepository.find({
        where: { uploadUuid: createCategoryDto.uploadUuid },
        });
        if (!draftFiles.length)   throw new NotFoundException('No uploaded draft images found.');
      }

      const category = this.categoryRepository.create(createCategoryDto);
      const savedCategory = await this.categoryRepository.save(category);

      // savedCategory.uploadUuid = createCategoryDto.uploadUuid;
      if (!createCategoryDto?.uploadUuid) return savedCategory;

      savedCategory.image = draftFiles?.length ? draftFiles[0].image : null;
      
      for (const draft of draftFiles) {


        const ext = path.extname(draft.image);
        const finalPath = `/app/uploads/${ValidFolders.CATEGORY}/${savedCategory.id}/${savedCategory.id}${ext}`;
        const tmpFilePath = `/app/uploads/${ValidFolders.CATEGORY}/${createCategoryDto.uploadUuid}/${draft.id}${ext}`;
  
        savedCategory.image = `${savedCategory.id}/${savedCategory.id}${ext}`;
        await this.categoryRepository.save(savedCategory);
        // productPicture.push(savedPicture);
      
        fs.mkdirSync(path.dirname(finalPath), { recursive: true });
        fs.renameSync(tmpFilePath, finalPath);
  
      }

      return await this.categoryRepository.save(category);
      
    } catch (error) {
      this.logger.error(`Failed to create category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.categoryRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find categories: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Category> {
    try {
      const category = await new APIFeatures(this.categoryRepository, queryParams).getOne(id);
      if (!category) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      return category;
    } catch (error) {
      this.logger.error(`Failed to find category with id ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    try {
      const category = await this.findOne(id);
      
      // If parent category is provided, verify it exists and avoid circular references
      if (updateCategoryDto.parentCategoryId) {
        if (updateCategoryDto.parentCategoryId === id) {
          throw new BadRequestException('A category cannot be its own parent');
        }
        
        await this.findOne(updateCategoryDto.parentCategoryId);
        
        // Check for circular references
        await this.validateNoCircularReference(updateCategoryDto.parentCategoryId, id);
      }
      
      Object.assign(category, updateCategoryDto);
      
      return await this.categoryRepository.save(category);
    } catch (error) {
      this.logger.error(`Failed to update category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      // Check if category has children
      const childrenCount = await this.categoryRepository.count({ where: { parentCategoryId: id } });
      if (childrenCount > 0) {
        throw new BadRequestException('Cannot delete a category that has child categories');
      }
      
      const category = await this.findOne(id);
      
      await this.categoryRepository.remove(category);
    } catch (error) {
      this.logger.error(`Failed to remove category: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Helper method to validate there are no circular references
  private async validateNoCircularReference(parentId: string, childId: string): Promise<void> {
    let currentId = parentId;
    const visitedIds = new Set();
    
    while (currentId) {
      if (visitedIds.has(currentId)) {
        throw new BadRequestException('Circular reference detected in category hierarchy');
      }
      
      if (currentId === childId) {
        throw new BadRequestException('This would create a circular reference in the category hierarchy');
      }
      
      visitedIds.add(currentId);
      
      const parent = await this.categoryRepository.findOne({ 
        where: { id: currentId },
        select: ['parentCategoryId']
      });
      
      if (!parent || !parent.parentCategoryId) break;
      
      currentId = parent.parentCategoryId;
    }
  }
} 