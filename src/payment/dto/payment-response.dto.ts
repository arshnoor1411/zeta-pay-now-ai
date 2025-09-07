export class AgentStep {
  step: string;
  detail: string;
}

export class PaymentResponseDto {
  decision: string;
  reasons: string[];
  agentTrace: AgentStep[];
  requestId: string;
}
