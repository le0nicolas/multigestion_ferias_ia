import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { AsignacionEstado } from '../../common/enums/asignacion-estado.enum';
import { AsignacionOrigen } from '../../common/enums/asignacion-origen.enum';
import { InscripcionEntity } from '../../inscripciones/entities/inscripcion.entity';
import { PuestoEntity } from '../../puestos/entities/puesto.entity';

@Entity('asignaciones_puesto')
export class AsignacionPuestoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => InscripcionEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'inscripcion_id',
  })
  inscripcion!: InscripcionEntity;

  @OneToOne(() => PuestoEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'puesto_id',
  })
  puesto!: PuestoEntity;

  @Column({
    type: 'varchar',
    length: 20,
    default: AsignacionOrigen.MANUAL,
  })
  origen!: AsignacionOrigen;

  @Column({
    type: 'varchar',
    length: 20,
    default: AsignacionEstado.CONFIRMADA,
  })
  estado!: AsignacionEstado;
}
