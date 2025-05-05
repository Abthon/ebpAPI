import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsRelations } from 'typeorm';
import { Inventory } from '../../common/entities/inventory.entity';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import { FindAllQueryParams, FindOneQueryParams } from '../../common/middlewares/api-features.dto';
import { APIFeatures } from '../../common/middlewares/api-features';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Variant)
    private variantRepository: Repository<Variant>,
    private readonly logger: LoggerService,
  ) {}

  async create(createInventoryDto: CreateInventoryDto): Promise<Inventory> {
    try {
      const { product: productId, variant: variantId, ...inventoryData } = createInventoryDto;
      
      // Check if SKU is already in use
      const existingSku = await this.inventoryRepository.findOne({ 
        where: { sku: inventoryData.sku } 
      });
      
      if (existingSku) {
        throw new ConflictException(`Inventory with SKU ${inventoryData.sku} already exists`);
      }
      
      // Create the inventory entity
      const inventory = this.inventoryRepository.create(inventoryData);
      
      // Validate product or variant association
      if (productId) {
        const product = await this.productRepository.findOne({ 
          where: { id: productId },
          relations: { inventory: true }
        });
        
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        
        if (product.inventory) {
          throw new ConflictException(`Product with ID ${productId} already has inventory assigned`);
        }
        
        inventory.product = product;
      } else if (variantId) {
        const variant = await this.variantRepository.findOne({ 
          where: { id: variantId },
          relations: { inventory: true }
        });
        
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        
        if (variant.inventory) {
          throw new ConflictException(`Variant with ID ${variantId} already has inventory assigned`);
        }
        
        inventory.variant = variant;
      } else {
        throw new BadRequestException('Either product or variant must be specified');
      }
      
      // Save inventory
      const savedInventory = await this.inventoryRepository.save(inventory);
      
      this.logger.log('Inventory created successfully');
      
      return savedInventory;
    } catch (error) {
      this.logger.error('Failed to create inventory', error);
      throw error;
    }
  }

  async findAll(queryParams?: FindAllQueryParams): Promise<{ data: Inventory[]; count: number; }> {
    try {
      const apiFeatures = new APIFeatures(
        this.inventoryRepository.createQueryBuilder('inventory')
          .leftJoinAndSelect('inventory.product', 'product')
          .leftJoinAndSelect('inventory.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct'),
        queryParams
      )
        .filter()
        .sort()
        .field()
        .paginate();

      const result = await apiFeatures.getMany();
      const data = result.data;
      const count = result.pagination.totalItems;
      
      this.logger.log('Inventories fetched successfully');
      
      return { data, count };
    } catch (error) {
      this.logger.error('Failed to fetch inventories', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Inventory> {
    try {
      const apiFeatures = new APIFeatures(
        this.inventoryRepository.createQueryBuilder('inventory')
          .leftJoinAndSelect('inventory.product', 'product')
          .leftJoinAndSelect('inventory.variant', 'variant')
          .leftJoinAndSelect('variant.product', 'variantProduct'),
        queryParams
      )
        .field();

      const inventory = await apiFeatures.getOne(id);
      
      if (!inventory) {
        throw new NotFoundException(`Inventory with ID ${id} not found`);
      }
      
      this.logger.log('Inventory fetched successfully');
      
      return inventory;
    } catch (error) {
      this.logger.error(`Failed to fetch inventory with ID ${id}`, error);
      throw error;
    }
  }

  async findBySku(sku: string): Promise<Inventory> {
    try {
      const inventory = await this.inventoryRepository.findOne({ 
        where: { sku },
        relations: { product: true, variant: true }
      });
      
      if (!inventory) {
        throw new NotFoundException(`Inventory with SKU ${sku} not found`);
      }
      
      this.logger.log('Inventory fetched by SKU successfully');
      
      return inventory;
    } catch (error) {
      this.logger.error(`Failed to fetch inventory with SKU ${sku}`, error);
      throw error;
    }
  }

  async update(id: string, updateInventoryDto: UpdateInventoryDto): Promise<Inventory> {
    try {
      const { product: productId, variant: variantId, ...inventoryData } = updateInventoryDto;
      
      // Find existing inventory
      const inventory = await this.inventoryRepository.findOne({
        where: { id },
        relations: {
          product: true,
          variant: true
        }
      });
      
      if (!inventory) {
        throw new NotFoundException(`Inventory with ID ${id} not found`);
      }
      
      // Check if updating to an existing SKU
      if (inventoryData.sku && inventoryData.sku !== inventory.sku) {
        const existingSku = await this.inventoryRepository.findOne({ 
          where: { sku: inventoryData.sku } 
        });
        
        if (existingSku) {
          throw new ConflictException(`Inventory with SKU ${inventoryData.sku} already exists`);
        }
      }
      
      // Update inventory data fields
      Object.assign(inventory, inventoryData);
      
      // Update associations if needed
      if (productId && (!inventory.product || inventory.product.id !== productId)) {
        const product = await this.productRepository.findOne({ 
          where: { id: productId },
          relations: { inventory: true }
        });
        
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        
        if (product.inventory && product.inventory.id !== id) {
          throw new ConflictException(`Product with ID ${productId} already has inventory assigned`);
        }
        
        inventory.product = product;
        inventory.variant = null; // Clear variant if product is set
      } else if (variantId && (!inventory.variant || inventory.variant.id !== variantId)) {
        const variant = await this.variantRepository.findOne({ 
          where: { id: variantId },
          relations: { inventory: true }
        });
        
        if (!variant) {
          throw new NotFoundException(`Variant with ID ${variantId} not found`);
        }
        
        if (variant.inventory && variant.inventory.id !== id) {
          throw new ConflictException(`Variant with ID ${variantId} already has inventory assigned`);
        }
        
        inventory.variant = variant;
        inventory.product = null; // Clear product if variant is set
      }
      
      // Save inventory
      const updatedInventory = await this.inventoryRepository.save(inventory);
      
      this.logger.log('Inventory updated successfully');
      
      return updatedInventory;
    } catch (error) {
      this.logger.error(`Failed to update inventory with ID ${id}`, error);
      throw error;
    }
  }

  async updateStock(id: string, quantity: number, increment: boolean = false): Promise<Inventory> {
    try {
      const inventory = await this.inventoryRepository.findOne({ where: { id } });
      
      if (!inventory) {
        throw new NotFoundException(`Inventory with ID ${id} not found`);
      }
      
      // If increment is true, add to current stock, otherwise set it directly
      if (increment) {
        inventory.stockQuantity += quantity;
      } else {
        inventory.stockQuantity = quantity;
      }
      
      // Ensure stock never goes below 0
      if (inventory.stockQuantity < 0) {
        inventory.stockQuantity = 0;
      }
      
      const updatedInventory = await this.inventoryRepository.save(inventory);
      
      this.logger.log('Inventory stock updated successfully');
      
      return updatedInventory;
    } catch (error) {
      this.logger.error(`Failed to update stock for inventory with ID ${id}`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const result = await this.inventoryRepository.softDelete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Inventory with ID ${id} not found`);
      }
      
      this.logger.log('Inventory deleted successfully');
    } catch (error) {
      this.logger.error(`Failed to delete inventory with ID ${id}`, error);
      throw error;
    }
  }

  async restore(id: string): Promise<Inventory> {
    try {
      const result = await this.inventoryRepository.restore(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Deleted inventory with ID ${id} not found`);
      }
      
      const restoredInventory = await this.inventoryRepository.findOne({ where: { id } });
      
      this.logger.log('Inventory restored successfully');
      
      return restoredInventory;
    } catch (error) {
      this.logger.error(`Failed to restore inventory with ID ${id}`, error);
      throw error;
    }
  }
}
