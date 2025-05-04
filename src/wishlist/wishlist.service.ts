import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';
import { APIFeatures } from '../common/middlewares/api-features';
import { LoggerService } from '../logger/logger.service';
import { CartService } from '../cart/cart.service';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistRepository: Repository<Wishlist>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    private readonly logger: LoggerService,
    private readonly cartService: CartService
  ) {}

  async addToWishlist(createWishlistDto: CreateWishlistDto): Promise<Wishlist> {
    try {
      if ((!createWishlistDto.product && !createWishlistDto.variant) || 
          (createWishlistDto.product && createWishlistDto.variant)) {
        throw new BadRequestException('Either product or variant must be provided, but not both');
      }

      const existingItem = await this.wishlistRepository.findOne({
        where: {
          user: { id: createWishlistDto.user.id },
          ...(createWishlistDto.product ? { product: { id: createWishlistDto.product.id } } : {}),
          ...(createWishlistDto.variant ? { variant: { id: createWishlistDto.variant.id } } : {})
        },
        relations: ['product', 'variant', 'user']
      });

      if (existingItem) {
        this.logger.log('Item already in wishlist');
        return existingItem;
      }

      const newWishlistItem = this.wishlistRepository.create({
        user: { id: createWishlistDto.user.id },
        ...(createWishlistDto.product ? { product: { id: createWishlistDto.product.id } } : {}),
        ...(createWishlistDto.variant ? { variant: { id: createWishlistDto.variant.id } } : {})
      });

      const savedItem = await this.wishlistRepository.save(newWishlistItem);
      
      this.logger.log('Item added to wishlist successfully');
      return savedItem;
    } catch (error) {
      this.logger.error('Failed to add item to wishlist', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams): Promise<{ data: Wishlist[]; count: number; }> {
    try {
      const apiFeatures = new APIFeatures(
        this.wishlistRepository,
        queryParams
      );

      const result = await apiFeatures.getMany();
      const data = result.data;
      const count = result.pagination.totalItems;
      
      this.logger.log('Wishlist items fetched successfully');
      
      return { data, count };
    } catch (error) {
      this.logger.error('Failed to fetch wishlist items', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams): Promise<Wishlist> {
    try {
      const wishlist = await new APIFeatures(
        this.wishlistRepository,
        queryParams
      ).getOne(id);
      
  
      this.logger.log('Wishlist item fetched successfully');
      
      return wishlist;
    } catch (error) {
      this.logger.error(`Failed to fetch wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateWishlistDto: UpdateWishlistDto): Promise<Wishlist> {
    try {
      const wishlist = await this.wishlistRepository.findOne({
        where: { id },
        relations: ['product', 'variant', 'user']
      });
      
      if (!wishlist) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }
      
      if (updateWishlistDto.product) {
        wishlist.product = { id: updateWishlistDto.product.id } as Product;
        wishlist.variant = null; 
      }
      
      if (updateWishlistDto.variant) {

        wishlist.variant = { id: updateWishlistDto.variant.id } as Variant;
        wishlist.product = null; 
      }
      
      const updatedWishlist = await this.wishlistRepository.save(wishlist);
      
      this.logger.log(`Wishlist item with ID ${id} updated successfully`);
      
      return updatedWishlist;
    } catch (error) {
      this.logger.error(`Failed to update wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.wishlistRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }
      
      this.logger.log(`Wishlist item with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Failed to remove wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  async clearWishlist(userId: string): Promise<void> {
    try {
      const result = await this.wishlistRepository.softDelete({
        user: { id: userId }
      });
      
      this.logger.log(`Wishlist cleared for user ${userId}, ${result.affected} items removed`);
    } catch (error) {
      this.logger.error(`Failed to clear wishlist for user ${userId}`, error);
      throw error;
    }
  }


  async moveToCart(id: string, quantity: number = 1): Promise<void> {
    try {
      const wishlistItem = await this.wishlistRepository.findOne({
        where: { id },
        relations: ['product', 'variant', 'user']
      });
      

      
      if (wishlistItem.product) {
        await this.cartService.addToCart({
          user: wishlistItem.user,
          product: wishlistItem.product,
          quantity
        });
      } else if (wishlistItem.variant) {
        await this.cartService.addToCart({
          user: wishlistItem.user,
          variant: wishlistItem.variant,
          quantity
        });
      }
      
      this.logger.log(`Wishlist item with ID ${id} moved to cart successfully`);
    } catch (error) {
      this.logger.error(`Failed to move wishlist item to cart: ${error.message}`, error);
      throw error;
    }
  }
}
