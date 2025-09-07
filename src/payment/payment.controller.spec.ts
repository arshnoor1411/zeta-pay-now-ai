import { Test, TestingModule } from '@nestjs/testing';
import { PaymentService } from './payment.service';
import { AgentService } from './agent.service';
import { MetricsService } from '../metric/metric.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Customer } from './entities/customer.entity';

describe('PaymentService', () => {
  let service: PaymentService;
  let agentService: AgentService;
  let metricsService: MetricsService;
  let mockCustomerRepo: any;
  let mockDataSource: any;

  beforeEach(async () => {
    mockCustomerRepo = { findOne: jest.fn() };
    agentService = { run: jest.fn() } as any;
    metricsService = { record: jest.fn() } as any;

    mockDataSource = {
      transaction: async (cb) => cb({}),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: AgentService, useValue: agentService },
        { provide: MetricsService, useValue: metricsService },
        { provide: getRepositoryToken(Customer), useValue: mockCustomerRepo },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
  });

  it('should enforce idempotency (reusing same idempotencyKey)', async () => {
    mockCustomerRepo.findOne.mockResolvedValue({ id: 'c_123' });

    (agentService.run as jest.Mock).mockResolvedValue({
      decision: 'allow',
      reasons: [],
      trace: [],
    });

    const dto = {
      customerId: 'c_123',
      amount: 50,
      currency: 'USD',
      payeeId: 'p_111',
      idempotencyKey: 'uuid-test',
    };

    const first = await service.decide(dto);
    const second = await service.decide(dto);

    expect(first.requestId).not.toBeNull();
    expect(second.requestId).toBe(first.requestId);
  });

  it('should record metrics after decision', async () => {
    mockCustomerRepo.findOne.mockResolvedValue({ id: 'c_123' });

    (agentService.run as jest.Mock).mockResolvedValue({
      decision: 'review',
      reasons: ['recent_disputes'],
      trace: [],
    });

    const dto = {
      customerId: 'c_123',
      amount: 500,
      currency: 'USD',
      payeeId: 'p_111',
      idempotencyKey: 'uuid-test-2',
    };

    await service.decide(dto);

    expect(metricsService.record).toHaveBeenCalledWith(
      'review',
      expect.any(Number),
    );
  });
});
