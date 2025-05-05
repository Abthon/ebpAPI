import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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

  async addToCart(userId: string, createCartDto: CreateCartDto): Promise<Cart> {
    try {
      this.logger.log(`Adding item to cart`);
      // TODO: remove handled by decorator 
      if ((!createCartDto.product && !createCartDto.variant) || 
          (createCartDto.product && createCartDto.variant)) {
        throw new BadRequestException('Either product or variant must be provided, but not both');
      }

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
          user: { id: userId },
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
        user: { id: userId },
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

  async findAll(queryParams?: FindAllQueryParams): Promise<{ data: Cart[]; count: number; }> {
    try {
      const apiFeatures = new APIFeatures(
        this.cartRepository,
        queryParams
      );

      const result = await apiFeatures.getMany();
      const data = result.data;
      const count = result.pagination.totalItems;
      
      this.logger.log('Cart items fetched successfully');
      
      return { data, count };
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

  async update(userId: string, id: string, updateCartDto: UpdateCartDto): Promise<Cart> {
    try {
      this.logger.log(`Updating cart item ${id}`);
      
      const cartItem = await this.findOne(id, {filters:`user:=${userId}`});
      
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

  async remove(id: string): Promise<void> {
    try {
      this.logger.log(`Removing cart item: ${id}`);
      
      const result = await this.cartRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Cart item with ID ${id} not found`);
      }
      
      this.logger.log(`Cart item with ID ${id} removed successfully`);
    } catch (error) {
      this.logger.error(`Failed to remove cart item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async clearCart(userId: string): Promise<void> {
    try {
      this.logger.log(`Clearing cart for user: ${userId}`);
      const carts = await this.findAll({filters:`user:=${userId}`, take: '0'});
      await this.cartRepository.remove(carts.data);
      this.logger.log(`Cart cleared for user ${userId}, ${carts.count} items removed`);
    } catch (error) {
      this.logger.error(`Failed to clear cart: ${error.message}`, error.stack);
      throw error;
    }
  }

}
