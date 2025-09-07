import { UUID } from 'crypto';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({
  name: 'payments',
})
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'customer_id',
    nullable: false,
  })
  customerId: string;

  @Column({
    name: 'amount',
    nullable: false,
  })
  amount: number;

  @Column({
    name: 'currency',
    nullable: false,
  })
  currency: string;

  @Column({
    name: 'payee_id',
    nullable: false,
  })
  payeeId: string;

  @Column({
    name: 'decision',
    nullable: false,
  })
  decision: string;

  @Column({
    name: 'reasons',
    nullable: false,
    type: 'simple-array',
  })
  reasons: string[];

  @Column({
    name: 'agent_trace',
    nullable: false,
    type: 'jsonb',
  })
  agentTrace: any;

  @Column({
    name: 'request_id',
    nullable: false,
  })
  requestId: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    nullable: false,
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
    nullable: true,
  })
  updatedAt: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'timestamptz',
    nullable: true,
  })
  deletedAt: Date;
}
