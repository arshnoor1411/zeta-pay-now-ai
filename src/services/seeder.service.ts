// src/seeder/seeder.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from 'src/payment/entities/customer.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SeederService implements OnModuleInit {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
  ) {}

  async onModuleInit() {
    const count = await this.customerRepo.count();
    if (count > 0) {
      return;
    }

    const customers = [
      this.customerRepo.create({
        id: 'c_123',
        balance: '300.00',
        recentDisputes: 0,
        deviceChange: false,
      }),
      this.customerRepo.create({
        id: 'c_456',
        balance: '100.00',
        recentDisputes: 2,
        deviceChange: true,
      }),
      this.customerRepo.create({
        id: 'c_789',
        balance: '50.00',
        recentDisputes: 0,
        deviceChange: false,
      }),
    ];

    await this.customerRepo.save(customers);
    console.log('✅ Seeded customers');
  }
}
