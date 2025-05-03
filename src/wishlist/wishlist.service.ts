import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wishlist } from '../common/entities/wishlist.entity';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { Cart } from '../common/entities/cart.entity';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { CreateCartDto } from '../cart/dto/create-cart.dto';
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
    private readonly cartService: CartService,
    private readonly logger: LoggerService,
  ) {}

  async addToWishlist(createWishlistDto: CreateWishlistDto): Promise<Wishlist> {
    try {
      const { ownerId, productId, variantId } = createWishlistDto;

      if (!productId && !variantId) {
        throw new BadRequestException('Either productId or variantId must be provided');
      }

      if (productId && variantId) {
        throw new BadRequestException('Cannot add both product and variant to wishlist at the same time');
      }

      let existingWishlistItem = null;
      
      if (productId) {
        existingWishlistItem = await this.wishlistRepository.findOne({
          where: { 
            ownerId, 
            product: { id: productId },
            variant: null
          }
        });
      } else if (variantId) {
        existingWishlistItem = await this.wishlistRepository.findOne({
          where: { 
            ownerId, 
            variant: { id: variantId },
            product: null
          }
        });
      }

      if (existingWishlistItem) {
        throw new ConflictException('This item is already in your wishlist');
      }

      const wishlistItem = this.wishlistRepository.create({
        ownerId
      });

      if (productId) {
        const product = await this.productRepository.findOne({ 
          where: { id: productId } 
        });
        
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        
        wishlistItem.product = product;
      } else if (variantId) {
        const variant = await this.variantRepository.findOne({ 
          where: { id: variantId } 
        });
        
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        
        wishlistItem.variant = variant;
      }

      const savedWishlist = await this.wishlistRepository.save(wishlistItem);
      
      this.logger.log('Item added to wishlist successfully');
      
      return savedWishlist;
    } catch (error) {
      this.logger.error('Failed to add item to wishlist', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams): Promise<{ data: Wishlist[]; count: number }> {
    try {
      const apiFeatures = new APIFeatures(
        this.wishlistRepository.createQueryBuilder('wishlist')
          .leftJoinAndSelect('wishlist.product', 'product')
          .leftJoinAndSelect('wishlist.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct')
          .leftJoinAndSelect('product.shop', 'productShop')
          .leftJoinAndSelect('variantProduct.shop', 'variantProductShop'),
        queryParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      
      this.logger.log('Wishlist items fetched successfully');
      
      return { 
        data: result.data, 
        count: result.pagination.totalItems 
      };
    } catch (error) {
      this.logger.error('Failed to fetch wishlist items', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams: FindOneQueryParams): Promise<Wishlist> {
    try {
      const apiFeatures = new APIFeatures(
        this.wishlistRepository.createQueryBuilder('wishlist')
          .leftJoinAndSelect('wishlist.product', 'product')
          .leftJoinAndSelect('wishlist.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct')
          .leftJoinAndSelect('product.shop', 'productShop')
          .leftJoinAndSelect('variantProduct.shop', 'variantProductShop')
          .where('wishlist.id = :id', { id }),
        queryParams
      )
        .field();

      const wishlist = await apiFeatures.getOne(id);
      
      if (!wishlist) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }
      
      this.logger.log('Wishlist item fetched successfully');
      
      return wishlist;
    } catch (error) {
      this.logger.error(`Failed to fetch wishlist item with ID ${id}`, error);
      throw error;
    }
  }

  async findByOwner(ownerId: string, queryParams: FindAllQueryParams): Promise<{ data: Wishlist[]; count: number }> {
    try {
      const ownerFilter = `ownerId=${ownerId}`;
      const filters = queryParams.filters 
        ? `${queryParams.filters},${ownerFilter}` 
        : ownerFilter;
      
      const enhancedParams = { ...queryParams, filters };

      const apiFeatures = new APIFeatures(
        this.wishlistRepository.createQueryBuilder('wishlist')
          .leftJoinAndSelect('wishlist.product', 'product')
          .leftJoinAndSelect('wishlist.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct'),
        enhancedParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      
      this.logger.log(`Wishlist items for owner ${ownerId} fetched successfully`);
      
      return { 
        data: result.data, 
        count: result.pagination.totalItems 
      };
    } catch (error) {
      this.logger.error(`Failed to fetch wishlist items for owner ${ownerId}`, error);
      throw error;
    }
  }

  async update(id: string, updateWishlistDto: UpdateWishlistDto): Promise<Wishlist> {
    try {
      const { productId, variantId } = updateWishlistDto;
      
      if (productId && variantId) {
        throw new BadRequestException('Cannot update to both product and variant at the same time');
      }
      
      if (!productId && !variantId) {
        throw new BadRequestException('Either productId or variantId must be provided');
      }

      const wishlistItem = await this.wishlistRepository.findOne({ 
        where: { id } 
      });
      
      if (!wishlistItem) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }

      if (productId) {
        const product = await this.productRepository.findOne({ 
          where: { id: productId } 
        });
        
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        
        wishlistItem.product = product;
        wishlistItem.variant = null; 
      } else if (variantId) {
        const variant = await this.variantRepository.findOne({ 
          where: { id: variantId } 
        });
        
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        
        wishlistItem.variant = variant;
        wishlistItem.product = null; 
      }

      const updatedWishlist = await this.wishlistRepository.save(wishlistItem);
      
      this.logger.log('Wishlist item updated successfully');
      
      return updatedWishlist;
    } catch (error) {
      this.logger.error(`Failed to update wishlist item ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.wishlistRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }
      
      this.logger.log('Wishlist item removed successfully');
    } catch (error) {
      this.logger.error(`Failed to remove wishlist item ${id}`, error);
      throw error;
    }
  }

  async clearWishlist(ownerId: string): Promise<void> {
    try {
      const result = await this.wishlistRepository.softDelete({ ownerId });
      
      this.logger.log(`Wishlist cleared for owner ${ownerId}. Items affected: ${result.affected}`);
    } catch (error) {
      this.logger.error(`Failed to clear wishlist for owner ${ownerId}`, error);
      throw error;
    }
  }

  async isItemInWishlist(
    ownerId: string, 
    productId?: string, 
    variantId?: string
  ): Promise<{ isInWishlist: boolean; wishlistItemId?: string }> {
    try {
      if (!productId && !variantId) {
        throw new BadRequestException('Either productId or variantId must be provided');
      }

      let wishlistItem = null;
      
      if (productId) {
        wishlistItem = await this.wishlistRepository.findOne({
          where: { 
            ownerId, 
            product: { id: productId },
            variant: null
          }
        });
      } else if (variantId) {
        wishlistItem = await this.wishlistRepository.findOne({
          where: { 
            ownerId, 
            variant: { id: variantId },
            product: null
          }
        });
      }

      return {
        isInWishlist: !!wishlistItem,
        wishlistItemId: wishlistItem ? wishlistItem.id : undefined
      };
    } catch (error) {
      this.logger.error('Failed to check if item is in wishlist', error);
      throw error;
    }
  }

  async moveToCart(id: string): Promise<Cart> {
    try {
      const wishlistItem = await this.wishlistRepository.findOne({
        where: { id },
        relations: ['product', 'variant']
      });
      
      if (!wishlistItem) {
        throw new NotFoundException(`Wishlist item with ID ${id} not found`);
      }
      
      // Create cart item
      const cartDto: CreateCartDto = {
        ownerId: wishlistItem.ownerId,
        quantity: 1
      };
      
      if (wishlistItem.product) {
        cartDto.productId = wishlistItem.product.id;
      } else if (wishlistItem.variant) {
        cartDto.variantId = wishlistItem.variant.id;
      }
      
      const cartItem = await this.cartService.addToCart(cartDto);
      
      await this.remove(id);
      
      this.logger.log(`Item moved from wishlist to cart successfully`);
      
      return cartItem;
    } catch (error) {
      this.logger.error(`Failed to move wishlist item ${id} to cart`, error);
      throw error;
    }
  }

  async getWishlistItemCount(ownerId: string): Promise<number> {
    try {
      const count = await this.wishlistRepository.count({
        where: { ownerId }
      });
      
      return count;
    } catch (error) {
      this.logger.error(`Failed to get wishlist count for owner ${ownerId}`, error);
      throw error;
    }
  }
}
