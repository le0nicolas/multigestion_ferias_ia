import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

import { FeriaEstado } from '../../common/enums/feria-estado.enum';
import { numericTransformer } from '../../common/transformers/numeric.transformer';

@Entity('ferias')
export class FeriaEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 180,
  })
  nombre!: string;

  @Column({
    type: 'date',
  })
  fecha!: string;

  @Column({
    type: 'varchar',
    length: 180,
  })
  lugar!: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: FeriaEstado.PLANIFICADA,
  })
  estado!: FeriaEstado;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  temperatura!: number | null;

  @Column({
    name: 'probabilidad_lluvia',
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  probabilidadLluvia!: number | null;

  @Column({
    name: 'visitantes_estimados',
    type: 'integer',
    nullable: true,
  })
  visitantesEstimados!: number | null;

  @Column({
    name: 'visitantes_reales',
    type: 'integer',
    nullable: true,
  })
  visitantesReales!: number | null;

  @Column({
    name: 'ocupacion_estimada',
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  ocupacionEstimada!: number | null;

  @Column({
    name: 'ocupacion_real',
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  ocupacionReal!: number | null;
}
