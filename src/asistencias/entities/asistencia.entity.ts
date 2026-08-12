import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { AsistenciaEstado } from '../../common/enums/asistencia-estado.enum';
import { InscripcionEntity } from '../../inscripciones/entities/inscripcion.entity';

@Entity('asistencias')
export class AsistenciaEntity {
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

  @Column({
    type: 'varchar',
    length: 20,
  })
  estado!: AsistenciaEstado;

  @Column({
    name: 'hora_llegada',
    type: 'timestamptz',
    nullable: true,
  })
  horaLlegada!: Date | null;
}
