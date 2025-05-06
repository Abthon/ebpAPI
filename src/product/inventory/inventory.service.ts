import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsRelations } from 'typeorm';
import { Inventory } from '../../common/entities/inventory.entity';
import { Product } from '../../common/entities/product.entity';
import { Variant } from '../../common/entities/variant.entity';
import { CreateInventoryDto } from '../_dto/create-inventory.dto';
import { UpdateInventoryDto } from '../_dto/update-inventory.dto';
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

  async findAll(queryParams?: FindAllQueryParams) {
    try {
      const result = new APIFeatures(this.inventoryRepository,queryParams).getMany();
      this.logger.log('Inventories fetched successfully');
      return result;
    } catch (error) {
      this.logger.error('Failed to fetch inventories', error);
      throw error;
    }
  }

  async findOne(id: string, queryParams?: FindOneQueryParams): Promise<Inventory> {
    try {
      const inventory = new APIFeatures(this.inventoryRepository,queryParams).getOne(id);
      this.logger.log('Inventory fetched successfully');
      
      return inventory;
    } catch (error) {
      this.logger.error(`Failed to fetch inventory with ID ${id}`, error);
      throw error;
    }
  }

  async update(id: string, updateInventoryDto: UpdateInventoryDto): Promise<Inventory> {
    try {
      const { ...inventoryData } = updateInventoryDto;
      
      // Find existing inventory
      const inventory = await this.findOne(id,{fields:`product.*,variant.*`});
      
      // Update inventory data fields
      Object.assign(inventory, inventoryData);
      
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
