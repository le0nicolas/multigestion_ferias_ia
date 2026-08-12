import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { IncidenteTipo } from '../../common/enums/incidente-tipo.enum';
import { InscripcionEntity } from '../../inscripciones/entities/inscripcion.entity';

@Entity('incidentes')
export class IncidenteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => InscripcionEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'inscripcion_id',
  })
  inscripcion!: InscripcionEntity;

  @Column({
    type: 'varchar',
    length: 30,
  })
  tipo!: IncidenteTipo;

  @Column({
    type: 'text',
  })
  descripcion!: string;

  @Column({
    type: 'smallint',
    default: 1,
  })
  gravedad!: number;

  @Column({
    type: 'boolean',
    default: false,
  })
  resuelto!: boolean;
}
