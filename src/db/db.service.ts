import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from 'src/common/entities/admin.entity';
import { hash } from 'bcryptjs';
import { BaseStatus } from 'src/common/constants';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

@Injectable()
export class DbService implements OnModuleInit {
  private readonly logger = new Logger(DbService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    this.logger.log('DbService module initialized');
  }

  async seedAdmin(){
    const adminRepository = this.dataSource.getRepository(Admin);
    this.logger.log('Seeding admin...');
    const email = this.configService.getOrThrow<string>("ADMIN_EMAIL");
    const exists = await adminRepository.findOne({ where: { email } });
    const password = this.configService.getOrThrow<string>("ADMIN_PASSWORD");
    const hashedPassword = await hash(password, 10);
    const admin = {
    name: "Admin",
    email,
    isEmailAuthenticated: true,
    password: hashedPassword,
    status: BaseStatus.ACTIVE,
    };

    if (!exists) {
    await adminRepository.save(admin);
    this.logger.log(`Amin ${admin.name} saved`);
    } else {
    this.logger.log(`Admin ${admin.name}   already exists`);
    }
  }   

}
