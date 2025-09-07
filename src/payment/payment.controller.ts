import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentRequestDto } from './dto/payment-request.dto';
import { RateLimitGuard } from 'src/common/guards/rate-limit.guard';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';

@Controller('payment')
@UseGuards(ApiKeyGuard, RateLimitGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('/decide')
  async decide(@Body() paymentRequestDto: PaymentRequestDto) {
    console.log('Inside controleler');
    return this.paymentService.decide(paymentRequestDto);
  }
}
