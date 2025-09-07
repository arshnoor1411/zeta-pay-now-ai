import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsService {
  private totalRequests = 0;
  private decisionCounts: Record<string, number> = {
    allow: 0,
    review: 0,
    block: 0,
  };
  private latencies: number[] = [];

  record(decision: string, latency: number) {
    this.totalRequests++;
    if (this.decisionCounts[decision] !== undefined) {
      this.decisionCounts[decision]++;
    }
    this.latencies.push(latency);
  }

  getMetrics() {
    const sorted = [...this.latencies].sort((a, b) => a - b);
    const p95Index = Math.floor(sorted.length * 0.95);
    return {
      totalRequests: this.totalRequests,
      decisionCounts: this.decisionCounts,
      p95LatencyMs: sorted[p95Index] || 0,
    };
  }
}
