import { Module } from '@nestjs/common';
import { MetricsService } from './metric.service';
import { MetricsController } from './metric.controller';

@Module({
  controllers: [MetricsController],
  providers: [MetricsService],
})
export class MetricModule {}
