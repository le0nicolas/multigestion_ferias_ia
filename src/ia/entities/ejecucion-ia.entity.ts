import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { FeriaEntity } from '../../ferias/entities/feria.entity';
import { EjecucionIaEstado } from '../enums/ejecucion-ia-estado.enum';
import { RecomendacionIaEntity } from './recomendacion-ia.entity';

@Entity('ejecuciones_ia')
export class EjecucionIaEntity {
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
    type: 'text',
  })
  objetivo!: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: EjecucionIaEstado.INICIADA,
  })
  estado!: EjecucionIaEstado;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  contexto!: Record<string, unknown> | null;

  @Column({
    name: 'log_agentes',
    type: 'jsonb',
    nullable: true,
  })
  logAgentes!: unknown[] | null;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  resultado!: Record<string, unknown> | null;

  @Column({
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  fecha!: Date;

  @OneToMany(
    () => RecomendacionIaEntity,
    (recomendacion) => recomendacion.ejecucion,
  )
  recomendaciones!: RecomendacionIaEntity[];
}
