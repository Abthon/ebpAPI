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
import { Variant } from 'src/common/entities/variant.entity';
import { CreateVariantDto } from './dto/create-variant.dto';
import { ProductPicture } from 'src/common/entities/product_picture.entity';
import { FileDraft } from 'src/common/entities/file_draft.entity';

import * as fs from 'fs';
import * as path from 'path';
import { ValidFolders } from 'src/common/constants';
export interface ProductWithPictures {
  product: Product;
  productPicture: ProductPicture[];
}  

@Injectable()
export class ProductService {
  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(Variant) private variantRepository: Repository<Variant>,
    @InjectRepository(Product) private productRepository: Repository<Product>,
    @InjectRepository(FileDraft) private fileDraftRepository: Repository<FileDraft>,
    @InjectRepository(ProductPicture) private productPictureRepository: Repository<ProductPicture>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<ProductWithPictures>  {
    try {
      // Create product with basic properties
      const product = this.productRepository.create({
        ...createProductDto,
        shop: { id: createProductDto?.shop },
        ...(createProductDto.category && { category: { id: createProductDto.category } }),
      });
      const savedProduct = await this.productRepository.save(product);

      const draftFiles = await this.fileDraftRepository.find({
        where: { uploadUuid: createProductDto.uploadUuid },
      });
  
      if (!draftFiles.length) {
        throw new NotFoundException('No uploaded draft images found.');
      }

      const productPicture: ProductPicture[] = [];

      for (const draft of draftFiles) {
        console.log("Draft image: ", draft.image)
        const picture = this.productPictureRepository.create({
          image: '',
          isCoverImage: false,
          product: savedProduct,
        });
  
        const savedPicture = await this.productPictureRepository.save(picture);

        const ext = path.extname(draft.image);
        const finalPath = `/app/uploads/${ValidFolders.PRODUCT}/${savedProduct.id}/${savedPicture.id}${ext}`;
        const tmpFilePath = `/app/uploads/${ValidFolders.PRODUCT}/${createProductDto.uploadUuid}/${draft.id}${ext}`;
  
        savedPicture.image = `${savedProduct.id}/${savedPicture.id}${ext}`;
        await this.productPictureRepository.save(savedPicture);
        productPicture.push(savedPicture);
      
        fs.mkdirSync(path.dirname(finalPath), { recursive: true });
        fs.renameSync(tmpFilePath, finalPath);
      }
  
      await this.fileDraftRepository.remove(draftFiles);
  
      return {
        product: savedProduct,
        productPicture,
      };
    } catch (error) {
      this.logger.error(`Failed to create product: ${error.message}`, error.stack);
      throw error;
    }
  }
  // TODO: INSTEAD OF ADDING VARIANTS ON UPDATE DO IT HERE 
  // async createVariant(id: string, createVariantDto: CreateVariantDto) {
  //   try {
  //     // const product = await this.productRepository.findOneOrFail({ where: { id } });
  //     // const group = await this.groupRepository.findOneOrFail({ where: { id: createVariantDto } });

  //     // Create a new option for the variant
  //     const product = await this.productRepository.update(id,{
  //       ...createVariantDto,
  //       // product: { id },
  //     });

  //     return await this.productRepository.save(product);
  //   } catch (error) {
  //     this.logger.error(`Failed to create variant: ${error.message}`, error.stack);
  //     throw error;
  //   }
  // }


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