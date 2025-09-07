import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({
  name: 'customers',
})
export class Customer {
  @PrimaryColumn()
  id: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance: string;

  @Column({ default: 0 })
  recentDisputes: number;

  @Column({ default: false })
  deviceChange: boolean;
}
