import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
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
    private readonly logger: LoggerService,
    private readonly cartService: CartService
  ) {}

  async addToWishlist(user: string, createWishlistDto: CreateWishlistDto): Promise<Wishlist> {
    try {

      this.logger.log(`Adding either product ${createWishlistDto?.product}  or variant ${createWishlistDto?.variant} to wishlist for user ${user}`);
      const newWishlistItem = this.wishlistRepository.create({
        user: { id: user },
        ...(createWishlistDto.product ? { product: { id: createWishlistDto.product } } : {}),
        ...(createWishlistDto.variant ? { variant: { id: createWishlistDto.variant } } : {})
      });

      const savedItem = await this.wishlistRepository.save(newWishlistItem);
      
      this.logger.log('Item added to wishlist successfully');
      return savedItem;
    } catch (error) {
      this.logger.error('Failed to add item to wishlist', error);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      const wishlist = new APIFeatures(this.wishlistRepository,queryParams).getMany();

      this.logger.log('Wishlist items fetched successfully');
      
      return  wishlist;
    } catch (error) {
      this.logger.error('Failed to fetch wishlist items', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Wishlist> {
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

  // async update(id: string, updateWishlistDto: UpdateWishlistDto): Promise<Wishlist> {
  //   try {
  //     const wishlist = await this.wishlistRepository.findOne({
  //       where: { id },
  //       relations: ['product', 'variant', 'user']
  //     });
      
  //     if (!wishlist) {
  //       throw new NotFoundException(`Wishlist item with ID ${id} not found`);
  //     }
      
  //     if (updateWishlistDto.product) {
  //       wishlist.product = { id: updateWishlistDto.product } as Product;
  //       wishlist.variant = null; 
  //     }
      
  //     if (updateWishlistDto.variant) {

  //       wishlist.variant = { id: updateWishlistDto.variant } as Variant;
  //       wishlist.product = null; 
  //     }
      
  //     const updatedWishlist = await this.wishlistRepository.save(wishlist);
      
  //     this.logger.log(`Wishlist item with ID ${id} updated successfully`);
      
  //     return updatedWishlist;
  //   } catch (error) {
  //     this.logger.error(`Failed to update wishlist item with ID ${id}`, error);
  //     throw error;
  //   }
  // }

  async remove(userId: string,id: string): Promise<void> {
    try {
      
      const result = await this.findOne(id,{filters:`user:=${userId}`})
      await this.wishlistRepository.remove(result);
      
      this.logger.log(`Wishlist item with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Failed to remove wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  // TODO: TO BE TESTED
  async clearWishlist(userId: string): Promise<void> {
    try {
      const result = await this.findAll({filters:`user:=${userId},`,take: '0'})
      console.log({result}) 
      await this.wishlistRepository.remove(result.data);
      this.logger.log(`Wishlist cleared for user ${userId}, ${result.pagination.totalItems} items removed`);
    } catch (error) {
      this.logger.error(`Failed to clear wishlist for user ${userId}`, error);
      throw error;
    }
  }


  async moveToCart(userId: string, id: string, quantity: number = 1): Promise<void> {
    try {
      const wishlistItem = await this.findOne(id, {
        filters:`user:=${userId}`
        ,fields: `product.*, variant.*,user.*`
      })
      console.log({wishlistItem})
      if (wishlistItem?.product) {
        await this.cartService.addToCart(wishlistItem.user.id,
          {
          product: wishlistItem.product.id,
          quantity
        });
      } else if (wishlistItem?.variant) {
        await this.cartService.addToCart(wishlistItem.user.id,
          {
          variant: wishlistItem.variant.id,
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
