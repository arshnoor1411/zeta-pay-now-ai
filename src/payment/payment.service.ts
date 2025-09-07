import { Injectable } from '@nestjs/common';
import { PaymentRequestDto } from './dto/payment-request.dto';
import { DataSource, Repository } from 'typeorm';
import { Idempotency } from './entities/idompotency.entity';
import { AgentStep, PaymentResponseDto } from './dto/payment-response.dto';
import { Customer } from './entities/customer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Payment } from './entities/payment.entity';
import { Case } from './entities/case.entity';
import { AgentService } from './agent.service';
import { MetricsService } from 'src/metric/metric.service';
import { KafkaService } from 'src/services/kafka.service';

@Injectable()
export class PaymentService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Customer)
    private customerRepo: Repository<Customer>,
    private agentService: AgentService,
    private metricsService: MetricsService,
    private kafkaService: KafkaService,
  ) {}
  async decide(paymentRequestDto: PaymentRequestDto) {
    try {
      console.log('Inside decide');
      const customer = await this.customerRepo.findOne({
        where: { id: paymentRequestDto.customerId },
      });
      if (!customer) throw new Error('Customer not found');

      console.log('customer', customer);

      return this.dataSource.transaction(async (manager) => {
        const start = Date.now();
        const result = await this.agentService.run(
          customer,
          paymentRequestDto,
          manager,
        );
        const latency = Date.now() - start;

        this.metricsService.record(result.decision, latency);

        const response = {
          decision: result.decision,
          reasons: result.reasons,
          agentTrace: result.trace,
          requestId: 'req_' + Math.random().toString(36).slice(2, 10),
        };

        await this.kafkaService.send('payment.decisions', {
          ...response,
          customerId: paymentRequestDto.customerId,
          amount: paymentRequestDto.amount,
          payeeId: paymentRequestDto.payeeId,
          timestamp: Date.now(),
        });

        return response;
      });
    } catch (error) {
      throw error;
    }
  }
}
