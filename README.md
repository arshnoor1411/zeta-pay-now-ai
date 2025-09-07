# PayNow + Agent Assist (NestJS)

## 1. How to Run Locally (Mac/Linux)

```bash
# Install dependencies
npm install

# Start the NestJS server
npm run start:dev

# Start Kafka locally (assuming Kafka and Zookeeper are installed)
# Start Zookeeper
zookeeper-server-start /usr/local/etc/kafka/zookeeper.properties &

# Start Kafka broker
kafka-server-start /usr/local/etc/kafka/server.properties &

# Test POST /payments/decide (example)
curl -X POST http://localhost:3000/payments/decide \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: super-secret' \
  -d '{"customerId":"c_123","amount":125.50,"currency":"USD","payeeId":"p_789","idempotencyKey":"uuid-1"}'
```

## 2. Architecture Diagram (ASCII)

```
  +---------------------+
  |   NestJS Server     |
  |---------------------|
  | /payments/decide    |<-- POST request with API Key
  |---------------------|
  | PaymentsService      |
  |  - IdempotencyCache  |
  |  - RateLimiter       |
  |  - AgentOrchestrator |
  +---------------------+
           |
           v
   +----------------+
   | In-Memory Tools |
   |----------------|
   | getBalance      |
   | getRiskSignals  |
   | recommend       |
   +----------------+
           |
           v
   +----------------+
   | Kafka Producer  |
   |----------------|
   | payment.decided |
   +----------------+
```

## 3. Optimizations

- **Latency:** lightweight in-memory cache and rate limiter for fast request handling.
- **Simplicity:** plain orchestrator class without heavy AI frameworks.
- **Security:** API key auth, PII redaction in logs.

## 4. Trade-offs

- **In-memory rate limiter vs Redis:** Chose in-memory for simplicity and local dev; Redis would be better for distributed systems.
- **Deterministic agent vs external LLM:** Allows offline testing and predictable traces.

## 5. Agentic AI Basics

- **Plan:** Checks balance, risk signals, thresholds.
- **Tools:** `getBalance`, `getRiskSignals`, `recommend`.
- **Retries/Guardrails:** Currently deterministic, can add max 2 retries/fallbacks for async tools.
- **Trace:** Returned in `agentTrace` array with `step` and `detail`.

## 6. Deterministic Stubs

- No external LLM is used.
- All tool calls are mocked deterministically.

## 7. Defense-in-depth

- PII is redacted in logs.
- `customerId` never logged directly.
- Input validation via `class-validator` DTOs.
- System reasons separated from user-facing messages.

## 8. Kafka Simulation

- Kafka producer publishes to `payment.decided` topic.
- Can run locally via Kafka installed on Mac/Linux.
- Messages printed to stdout for verification.
