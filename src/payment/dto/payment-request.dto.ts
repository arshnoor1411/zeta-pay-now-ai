import { IsNotEmpty, IsNumber, MinLength } from 'class-validator';
import type { UUID } from 'crypto';

export class PaymentRequestDto {
  @MinLength(1)
  customerId: string;

  @IsNumber()
  amount: number;

  @IsNotEmpty()
  currency: string;

  @MinLength(1)
  payeeId: string;

  @IsNotEmpty()
  idempotencyKey: string;
}
