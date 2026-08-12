import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { numericTransformer } from '../../common/transformers/numeric.transformer';
import { FeriaEntity } from '../../ferias/entities/feria.entity';

@Entity('puestos')
export class PuestoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => FeriaEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'feria_id',
  })
  feria!: FeriaEntity;

  @Column({
    type: 'varchar',
    length: 30,
  })
  codigo!: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  sector!: string;

  @Column({
    type: 'numeric',
    precision: 6,
    scale: 2,
    transformer: numericTransformer,
  })
  ancho!: number;

  @Column({
    type: 'numeric',
    precision: 6,
    scale: 2,
    transformer: numericTransformer,
  })
  profundidad!: number;

  @Column({
    type: 'boolean',
    default: false,
  })
  accesible!: boolean;

  @Column({
    type: 'boolean',
    default: true,
  })
  habilitado!: boolean;
}
