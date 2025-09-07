import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PaymentModule } from './payment/payment.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { applicationConfig } from 'config/application-config';
import { SeederService } from './services/seeder.service';
import { Customer } from './payment/entities/customer.entity';
import { MetricModule } from './metric/metric.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: applicationConfig.db.host,
      port: 5432,
      username: applicationConfig.db.user,
      password: applicationConfig.db.password,
      database: applicationConfig.db.name,
      autoLoadEntities: true,
      synchronize: true,
    }),
    PaymentModule,
    TypeOrmModule.forFeature([Customer]),
    MetricModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeederService],
})
export class AppModule {}
