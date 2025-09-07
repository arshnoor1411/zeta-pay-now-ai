import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({
  name: 'cases',
})
export class Case {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  customerId: string;

  @Column('jsonb')
  payment: any;

  @Column()
  reason: string;
}
