import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { numericTransformer } from '../../common/transformers/numeric.transformer';
import { RecomendacionIaEstado } from '../enums/recomendacion-ia-estado.enum';
import { RecomendacionIaTipo } from '../enums/recomendacion-ia-tipo.enum';
import { EjecucionIaEntity } from './ejecucion-ia.entity';

@Entity('recomendaciones_ia')
export class RecomendacionIaEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(
    () => EjecucionIaEntity,
    (ejecucion) => ejecucion.recomendaciones,
    {
      nullable: false,
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'ejecucion_ia_id',
  })
  ejecucion!: EjecucionIaEntity;

  @Column({
    type: 'varchar',
    length: 30,
  })
  tipo!: RecomendacionIaTipo;

  @Column({
    type: 'text',
  })
  recomendacion!: string;

  @Column({
    type: 'text',
  })
  justificacion!: string;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  confianza!: number | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: RecomendacionIaEstado.PENDIENTE,
  })
  estado!: RecomendacionIaEstado;

  @Column({
    name: 'comentario_decision',
    type: 'text',
    nullable: true,
  })
  comentarioDecision!: string | null;

  @Column({
    name: 'resultado_obtenido',
    type: 'text',
    nullable: true,
  })
  resultadoObtenido!: string | null;

  @Column({
    type: 'boolean',
    nullable: true,
  })
  efectiva!: boolean | null;
}
