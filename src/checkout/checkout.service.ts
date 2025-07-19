import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Checkout } from 'src/common/entities/checkout.entity';
import { DataSource, Repository } from 'typeorm';
import { CheckoutItem } from 'src/common/entities/checkout_item.entity';
import { LoggerService } from 'src/logger/logger.service';
import { FindAllQueryParams, FindOneQueryParams } from '../common/middlewares/api-features.dto';
import { APIFeatures } from '../common/middlewares/api-features';
import { CheckoutItemDto } from './dto/checkout-item.dto';
import { TokenPayload } from 'src/common/constants';
import { v4 as uuidv4 } from 'uuid';
import { DeleteCheckoutDto } from './dto/delete-checkout.dto';
import { CheckoutStatusDto } from './dto/checkout-status.dto';

@Injectable()
export class CheckoutService {
  constructor(
    @InjectRepository(Checkout)
    private readonly checkoutRepository: Repository<Checkout>,
    
    @InjectRepository(CheckoutItem)
    private readonly checkoutItemRepository: Repository<CheckoutItem>, 
    
    private readonly logger: LoggerService,
    private readonly dataSource: DataSource,
  ){}

  async create(user: TokenPayload, createCheckoutDto: CreateCheckoutDto): Promise<Checkout> {
    const guest = user ? null : createCheckoutDto.guest? createCheckoutDto.guest : uuidv4();

    try {
      const items: CheckoutItem[] = createCheckoutDto.items.map((itemDto: CheckoutItemDto) => {
        return this.checkoutItemRepository.create({
          // price: itemDto.price,
          // amount: itemDto.amount,
          ...itemDto,
          product: itemDto.product ? { id: itemDto.product } : null,
          variant: itemDto.variant ? { id: itemDto.variant } : null
        });
      });      
  
      const savedCheckoutItem = await this.checkoutItemRepository.save(items);
  
      const checkout = this.checkoutRepository.create({
        user: user ? user : null,
        guest: user ? null : guest,
        ...createCheckoutDto,
        checkoutItem: savedCheckoutItem
      });
  
      const savedCheckout = await this.checkoutRepository.save(checkout);
  
      return savedCheckout;
    } catch (error) {
      this.logger.error(`Error creating user: ${error.message}`);
      throw error;
    }
  }
  

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.checkoutRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find checkouts: ${error.message}`);
      throw error;
    }
  }

  async findAllItems(queryParams?: FindAllQueryParams) {
    try {
      return await new APIFeatures(this.checkoutItemRepository, queryParams).getMany();
    } catch (error) {
      this.logger.error(`Failed to find checkouts: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Checkout> {
    try {
      const checkout = await new APIFeatures(this.checkoutRepository, queryParams).getOne(id);
      if (!checkout) {
        throw new NotFoundException(`checkout with ID ${id} not found`);
      }
      return checkout;
    } catch (error) {
      this.logger.error(`Failed to find checkout: ${error.message}`);
      throw error;
    }
  }

  async findAllForGuest( queryParams?: FindAllQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);

      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.checkoutRepository, queryParams).getMany();

      this.logger.log(`Cart items fetched for guest ${queryParams.guest}`);
      return result;
    } catch (error) {
      this.logger.error('Failed to fetch guest cart items', error);
      throw error;
    }
  }

  async findAllItemsForGuest( queryParams?: FindAllQueryParams) {
    try {
      if (!queryParams.guest) {
        throw new BadRequestException('guest is required');
      }

      const filters = queryParams?.filters ? queryParams.filters.split(',') : [];
      const updatedFilters = filters
        .filter(f => !f.startsWith('guest='))
        .concat(`guest=${queryParams.guest}`);

      
      queryParams.filters = updatedFilters.join(',');

      const result = await new APIFeatures(this.checkoutItemRepository, queryParams).getMany();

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

      const result = await new APIFeatures(this.checkoutRepository, queryParams).getOne(id);

      this.logger.log(`Cart item ${id} fetched for guest ${queryParams.guest}`);

      return result;
    } catch (error) {
      this.logger.error(`Failed to fetch cart item ${id} for guest ${queryParams.guest}`, error);
      throw error;
    }
  }


  async statusUpdate(id: string, chekoutStatusUpdateDto: CheckoutStatusDto) {
    try {
      const checkout = await this.findOne(id);
      
      Object.assign(checkout, chekoutStatusUpdateDto);
      
      return await this.checkoutRepository.save(checkout);
    } catch (error) {
      this.logger.error(`Failed to update status of checkout: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getOrdersForShop(id: string) {
    try {
      const products = await this.dataSource.getRepository(CheckoutItem)
          .createQueryBuilder('ci')
          .leftJoinAndSelect('ci.product', 'p')
          .leftJoinAndSelect('ci.checkout', 'c')
          .leftJoinAndSelect('p.shop', 's')
          .where('s.id = :id', { id })
          .getMany();
      return products;
    }
    catch (error) {
      this.logger.error(`Failed to get orders for shop: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string, user: TokenPayload, deleteCheckoutDto: DeleteCheckoutDto): Promise<void> {
    try {
      const checkout = await this.findOne(id);

      const isGuestAuthorized =
        deleteCheckoutDto.guest && checkout.guest === deleteCheckoutDto.guest;
    
      if (user || isGuestAuthorized) {
        await this.checkoutRepository.remove(checkout);
      } else {
        throw new UnauthorizedException('You are not authorized to delete this checkout.');
      }
    } catch (error) {
      this.logger.error(`Failed to remove checkout: ${error.message}`, error.stack);
      throw error;
    }
  }
}