import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Customer } from './entities/customer.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Case } from './entities/case.entity';
import { Idempotency } from './entities/idompotency.entity';
import { Payment } from './entities/payment.entity';
import { AgentService } from './agent.service';
import { MetricsService } from 'src/metric/metric.service';
import { KafkaService } from 'src/services/kafka.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Payment, Case, Idempotency])],
  controllers: [PaymentController],
  providers: [PaymentService, AgentService, MetricsService, KafkaService],
})
export class PaymentModule {}
