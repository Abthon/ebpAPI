import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from '../common/entities/cart.entity';
import { Product } from '../common/entities/product.entity';
import { Variant } from '../common/entities/variant.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';
import { APIFeatures } from '../common/middlewares/api-features';
import { LoggerService } from '../logger/logger.service';
import { TokenPayload } from 'src/common/constants';
import { DeleteCartDto } from './dto/delete-cart-dto';
@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    private readonly logger: LoggerService,
  ) {}

  async addToCart(userId: string, createCartDto: CreateCartDto, guest: string): Promise<Cart> {
    try {
      this.logger.log(`Adding item to cart`);
      // TODO: remove handled by validator 
      // if ((!createCartDto.product && !createCartDto.variant) || 
      //     (createCartDto.product && createCartDto.variant)) {
      //   throw new BadRequestException('Either product or variant must be provided, but not both');
      // }

      if (createCartDto?.variant) {    
        // TODO: should use variant inventory 
        const variantWithProduct = await this.variantRepository.findOne({
          where: { id: createCartDto.variant },
          relations: ['product']
        });
        
        if (variantWithProduct?.product?.stock < createCartDto.quantity) {
          throw new BadRequestException(`Not enough stock available for this variant`);
        }
      }

      const existingItem = await this.cartRepository.findOne({
        where: {
          ...(userId ? { user: { id: userId } } : { guest: guest }),          
          ...(createCartDto.product ? { product: { id: createCartDto.product } } : {}),
          ...(createCartDto.variant ? { variant: { id: createCartDto.variant } } : {})
        },
        relations: ['product', 'variant', 'user']
      });

      if (existingItem) {
        existingItem.quantity += createCartDto.quantity;
        const updatedItem = await this.cartRepository.save(existingItem);
        
        this.logger.log('Cart item quantity updated successfully');
        return updatedItem;
      }

      const newCartItem = this.cartRepository.create({
        ...(userId ? { user: { id: userId } } : { guest: guest }),
        quantity: createCartDto.quantity,
        ...(createCartDto.product ? { product: { id: createCartDto.product } } : {}),
        ...(createCartDto.variant ? { variant: { id: createCartDto.variant } } : {})
      });

      const savedItem = await this.cartRepository.save(newCartItem);
      
      this.logger.log('Item added to cart successfully');
      return savedItem;
    } catch (error) {
      this.logger.error('Failed to add item to cart', error);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      const result = new APIFeatures(this.cartRepository,queryParams).getMany();
      
      this.logger.log('Cart items fetched successfully');
      
      return result;
    } catch (error) {
      this.logger.error('Failed to fetch cart items', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Cart> {
    try {
      const cart = await new APIFeatures(
        this.cartRepository,
        queryParams
      ).getOne(id);
      
      if (!cart) {
        throw new NotFoundException(`Cart item with ID ${id} not found`);
      }
      
      this.logger.log('Cart item fetched successfully');
      
      return cart;
    } catch (error) {
      this.logger.error(`Failed to fetch cart item with ID ${id}`, error);
      throw error;
    }
  }

  async findAllForGuest(queryParams?: FindAllQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);

      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.cartRepository, queryParams).getMany();

      this.logger.log(`Cart items fetched for guest ${queryParams.guest}`);
      return result;
    } catch (error) {
      this.logger.error('Failed to fetch guest cart items', error);
      throw error;
    }
  }

    async findOneForGuest(id: string, queryParams?: FindOneQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);

      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.cartRepository, queryParams).getOne(id);

      this.logger.log(`Cart item ${id} fetched for guest ${queryParams.guest}`);
      return result;
    } catch (error) {
      this.logger.log(`Cart item ${id} fetched for guest ${queryParams.guest}`);

      throw error;
    }
  }

  async update(userId: string, id: string, updateCartDto: UpdateCartDto): Promise<Cart> {
    try {
      this.logger.log(`Updating cart item ${id}`);
      
        const cartItem = await this.findOne(id, {
          fields: `user.*,guest, product, variant, quantity`,
        });

        const isUserMatch = userId && cartItem.user?.id === userId;
        const isGuestMatch = updateCartDto.guest && cartItem.guest === updateCartDto.guest;

        if (!isUserMatch && !isGuestMatch) {
          throw new BadRequestException('You are not authorized to update this cart item');
        }      
      // if (updateCartDto.quantity) {
        if (updateCartDto.quantity > cartItem.quantity) {
          if (cartItem.product) {
            const product = await this.productRepository.findOne({
              where: { id: cartItem.product.id }
            });
            
            if (product && product.stock < updateCartDto.quantity) {
              throw new BadRequestException(`Not enough stock available for this product`);
            }
          } else if (cartItem.variant) {
            const variant = await this.variantRepository.findOne({
              where: { id: cartItem.variant.id },
              relations: ['product']
            });
            
            if (variant?.product?.stock < updateCartDto.quantity) {
              throw new BadRequestException(`Not enough stock available for this variant`);
            }
          }
        }
        
        cartItem.quantity = updateCartDto.quantity;
      // }
      
      const updatedCart = await this.cartRepository.save(cartItem);
      
      this.logger.log(`Cart item with ID ${id} updated successfully`);
      
      return updatedCart;
    } catch (error) {
      this.logger.error(`Failed to update cart item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string, user: TokenPayload, deleteCartDto: DeleteCartDto): Promise<void> {
    try {
      const cart = await this.findOne(id);
      const isGuestAuthorized =
      deleteCartDto.guest && cart.guest === deleteCartDto.guest;
    
      if (user || isGuestAuthorized) {
      this.logger.log(`Removing cart item: ${id}`);
      
      const result = await this.cartRepository.delete(id);
      
      
      this.logger.log(`Cart item with ID ${id} removed successfully`);
      } else {
        throw new UnauthorizedException('You are not authorized to delete this cart.');
      }
    } catch (error) {
      this.logger.error(`Failed to remove cart item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async clearCart(userId: string,deleteCartDto : DeleteCartDto): Promise<void> {
    try {
      this.logger.log(`Clearing cart for user: ${userId || deleteCartDto.guest}`);

      let filters = '';
      if (userId) {
        filters = `user:=${userId}`;
      } else if (deleteCartDto.guest) {
        filters = `guest:=${deleteCartDto.guest}`;
      } else {
        throw new BadRequestException('You are not authorized to delete this cart.');
      }

      const carts = await this.findAll({ filters, take: '0' });
      console.log(carts)
      if(carts.pagination.totalItems === 0){
        throw new BadRequestException('You are not authorized to delete this cart.');
      }

      await this.cartRepository.remove(carts.data);
      this.logger.log(`Cart cleared for user ${userId || deleteCartDto.guest}, ${carts.data.count} items removed`);
    } catch (error) {
      this.logger.error(`Failed to clear cart: ${error.message}`, error.stack);
      throw error;
    }
  }

}
