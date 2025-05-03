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

  async addToCart(createCartDto: CreateCartDto): Promise<Cart> {
    try {
      const { ownerId, productId, variantId, quantity = 1 } = createCartDto;

      if (!productId && !variantId) {
        throw new BadRequestException('Either productId or variantId must be provided');
      }

      if (productId && variantId) {
        throw new BadRequestException('Cannot add both product and variant to cart at the same time');
      }

      let existingCartItem = null;
      
      if (productId) {
        existingCartItem = await this.cartRepository.findOne({
          where: { ownerId, product: { id: productId }, variant: null }
        });
      } else if (variantId) {
        existingCartItem = await this.cartRepository.findOne({
          where: { ownerId, variant: { id: variantId }, product: null }
        });
      }

      if (existingCartItem) {
        existingCartItem.quantity += quantity;
        return this.cartRepository.save(existingCartItem);
      }

      const cartItem = this.cartRepository.create({
        ownerId,
        quantity
      });

      if (productId) {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        cartItem.product = product;
      } else if (variantId) {
        const variant = await this.variantRepository.findOne({ where: { id: variantId } });
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        cartItem.variant = variant;
      }

      return this.cartRepository.save(cartItem);
    } catch (error) {
      this.logger.error('Failed to add item to cart', error);
      throw error;
    }
  }

  async findAll(queryParams: FindAllQueryParams): Promise<{ data: Cart[]; count: number }> {
    try {
      const apiFeatures = new APIFeatures(
        this.cartRepository.createQueryBuilder('cart')
          .leftJoinAndSelect('cart.product', 'product')
          .leftJoinAndSelect('cart.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct'),
        queryParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      
      return { 
        data: result.data, 
        count: result.pagination.totalItems 
      };
    } catch (error) {
      this.logger.error('Failed to fetch cart items', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<Cart> {
    try {
      const cart = await this.cartRepository.findOne({ 
        where: { id },
        relations: ['product', 'variant', 'variant.product']
      });
      
      if (!cart) {
        throw new NotFoundException(`Cart item with ID ${id} not found`);
      }
      
      return cart;
    } catch (error) {
      this.logger.error(`Failed to fetch cart item with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateCartDto: UpdateCartDto): Promise<Cart> {
    try {
      const cartItem = await this.cartRepository.findOne({ where: { id } });
      
      if (!cartItem) {
        throw new NotFoundException(`Cart item with ID ${id} not found`);
      }

      if (updateCartDto.quantity) {
        cartItem.quantity = updateCartDto.quantity;
      }

      return this.cartRepository.save(cartItem);
    } catch (error) {
      this.logger.error(`Failed to update cart item ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.cartRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Cart item with ID ${id} not found`);
      }
      
      this.logger.log('Cart item deleted successfully');
    } catch (error) {
      this.logger.error(`Failed to delete cart item ${id}`, error);
      throw error;
    }
  }
}
