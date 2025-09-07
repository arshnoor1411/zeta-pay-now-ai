import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

interface Bucket {
  tokens: number;
  lastRefill: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();
  private readonly capacity = 5;
  private readonly refillRate = 5;

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const { customerId } = req.body;

    const now = Date.now();
    let bucket = this.buckets.get(customerId);

    if (!bucket) {
      bucket = { tokens: this.capacity, lastRefill: now };
      this.buckets.set(customerId, bucket);
    }

    // refill tokens
    const elapsed = (now - bucket.lastRefill) / 1000;
    const refill = Math.floor(elapsed * this.refillRate);
    if (refill > 0) {
      bucket.tokens = Math.min(this.capacity, bucket.tokens + refill);
      bucket.lastRefill = now;
    }

    if (bucket.tokens > 0) {
      bucket.tokens--;
      return true;
    }

    throw new BadRequestException(
      `Rate limit exceeded for customerId ${customerId}`,
    );
  }
}
