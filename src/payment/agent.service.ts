// src/agent/agent.service.ts
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Case } from './entities/case.entity';
import { PaymentRequestDto } from './dto/payment-request.dto';
import { Customer } from './entities/customer.entity';

export interface AgentStep {
  step: string;
  detail: string;
}

@Injectable()
export class AgentService {
  private readonly DAILY_THRESHOLD = 200;

  constructor(
    @InjectRepository(Case)
    private readonly caseRepo: Repository<Case>,
  ) {}

  async run(
    customer: Customer,
    req: PaymentRequestDto,
    manager,
  ): Promise<{ decision: string; reasons: string[]; trace: AgentStep[] }> {
    const trace: AgentStep[] = [];
    const reasons: string[] = [];
    const amount = req.amount;

    let decision: 'allow' | 'review' | 'block' = 'allow';

    trace.push({ step: 'plan', detail: 'Check balance, risk, and thresholds' });

    const balance = parseFloat(customer.balance);
    trace.push({ step: 'tool:getBalance', detail: `balance=${balance}` });

    trace.push({
      step: 'tool:getRiskSignals',
      detail: `recent_disputes=${customer.recentDisputes}, device_change=${customer.deviceChange}`,
    });

    if (customer.recentDisputes > 1 && customer.deviceChange) {
      decision = 'block';
      reasons.push('recent_disputes', 'suspicious_device_change');
      trace.push({
        step: 'agent:rule',
        detail: 'blocked due to disputes>1 and device_change',
      });
    } else if (amount > this.DAILY_THRESHOLD) {
      decision = 'review';
      reasons.push('amount_above_daily_threshold');
      trace.push({
        step: 'agent:rule',
        detail: `amount ${amount} > daily_threshold ${this.DAILY_THRESHOLD}`,
      });
    } else if (balance < amount) {
      decision = 'review';
      reasons.push('insufficient_balance');
      trace.push({
        step: 'agent:rule',
        detail: `balance ${balance} < amount ${amount}`,
      });
    } else {
      decision = 'allow';
      trace.push({
        step: 'agent:rule',
        detail: 'passed basic checks -> allow',
      });
    }

    if (decision === 'allow') {
      customer.balance = (balance - amount).toFixed(2);
      await manager.save(customer);
      trace.push({
        step: 'tool:reserve',
        detail: `reserved=${amount}, new_balance=${customer.balance}`,
      });
    }

    if (decision === 'review' || decision === 'block') {
      const caseEntity = this.caseRepo.create({
        customerId: customer.id,
        payment: req,
        reason: reasons.join(';') || decision,
      });
      await manager.save(caseEntity);
      trace.push({
        step: 'tool:createCase',
        detail: `case_id=${caseEntity.id}, reason=${caseEntity.reason}`,
      });
    }

    return { decision, reasons, trace };
  }
}
