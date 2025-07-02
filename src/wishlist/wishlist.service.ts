import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';
import { APIFeatures } from '../common/middlewares/api-features';
import { LoggerService } from '../logger/logger.service';
import { CartService } from '../cart/cart.service';
import { v4 as uuidv4 } from 'uuid';
import { DeleteWishlistDto } from './dto/delete-wishlist-dto';
import { MoveToCartDto } from './dto/move-to-cart.dto';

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
      const guest = user ? null : createWishlistDto.guest? createWishlistDto.guest : uuidv4();

      this.logger.log(`Adding either product ${createWishlistDto?.product}  or variant ${createWishlistDto?.variant} to wishlist for user ${user}`);
      const newWishlistItem = this.wishlistRepository.create({
        ...(user ? { user: { id: user } } : { guest: guest }),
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

  async remove(userId: string,id: string , deleteWishlistDto: DeleteWishlistDto): Promise<void> {
    try {
      const result = await this.findOne(id)
      const isGuestAuthorized =
      deleteWishlistDto.guest && result.guest === deleteWishlistDto.guest;
    
      if (userId || isGuestAuthorized) {
        await this.wishlistRepository.remove(result);
        
        this.logger.log(`Wishlist item with ID ${id} removed successfully`);
      } else {
        throw new UnauthorizedException('You are not authorized to delete this wishlist.');
      }
    } catch (error) {
      this.logger.error(`Failed to remove wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  // TODO: TO BE TESTED
  async clearWishlist(userId: string, deleteWishlistDto: DeleteWishlistDto): Promise<void> {
    try {

      let filters = '';
      if (userId) {
        filters = `user:=${userId}`;
      } else if (deleteWishlistDto.guest) {
        filters = `guest:=${deleteWishlistDto.guest}`;
      } else {
        throw new BadRequestException('You are not authorized to delete this wishlist');
      }
      const result = await this.findAll({ filters, take: '0' });
      console.log({result}) 
      if(result.pagination.totalItems === 0){
        throw new BadRequestException('You are not authorized to delete this wishlist.');
      }

      await this.wishlistRepository.remove(result.data);
      this.logger.log(`Wishlist cleared for user ${userId || deleteWishlistDto.guest}, ${result.pagination.totalItems} items removed`);
    } catch (error) {
      this.logger.error(`Failed to clear wishlist for user ${userId || deleteWishlistDto.guest}`, error);
      throw error;
    }
  }


  async moveToCart(userId: string, id: string, moveToCartDto: MoveToCartDto): Promise<void> {
    try {
      const wishlistItem = await this.findOne(id, {
        fields: `product.*, variant.*,user.*`
      })
      console.log({wishlistItem})
      const isUserMatch = userId && wishlistItem.user?.id === userId;
      const isGuestMatch = moveToCartDto.guest && wishlistItem.guest === moveToCartDto.guest;

      if (!isUserMatch && !isGuestMatch) {
        throw new BadRequestException('You are not authorized to move this item to the cart');
      }

      const quantity = moveToCartDto.quantity;

      if (wishlistItem?.product) {
        await this.cartService.addToCart(wishlistItem.user?.id,
          {
          product: wishlistItem.product.id,
          quantity
        },
        wishlistItem.guest);
      } else if (wishlistItem?.variant) {
        await this.cartService.addToCart(wishlistItem.user?.id,
          {
          variant: wishlistItem.variant.id,
         quantity
        },
        wishlistItem.guest);
      }
      
      this.logger.log(`Wishlist item with ID ${id} moved to cart successfully`);
    } catch (error) {
      this.logger.error(`Failed to move wishlist item to cart: ${error.message}`, error);
      throw error;
    }
  }

  async findAllForGuest(queryParams?: FindAllQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      // Inject guest into filters
      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);
      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.wishlistRepository, queryParams).getMany();

      this.logger.log(`Wishlist items fetched for guest ${queryParams.guest}`);
      return result;
    } catch (error) {
      this.logger.error('Failed to fetch guest wishlist items', error);
      throw error;
    }
  }

  async findOneForGuest(id: string, queryParams?: FindOneQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      // Enforce guest ownership
      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);
      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.wishlistRepository, queryParams).getOne(id);

      this.logger.log(`Wishlist item ${id} fetched for guest ${queryParams.guest}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to fetch wishlist item ${id} for guest ${queryParams.guest}`, error);
      throw error;
    }
  }

}
