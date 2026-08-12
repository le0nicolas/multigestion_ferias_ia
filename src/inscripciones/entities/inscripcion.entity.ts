import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { InscripcionEstado } from '../../common/enums/inscripcion-estado.enum';
import { FeriaEntity } from '../../ferias/entities/feria.entity';
import { FerianteEntity } from '../../feriantes/entities/feriante.entity';

@Entity('inscripciones')
export class InscripcionEntity {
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

  @ManyToOne(() => FerianteEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'feriante_id',
  })
  feriante!: FerianteEntity;

  @Column({
    type: 'varchar',
    length: 20,
    default: InscripcionEstado.PENDIENTE,
  })
  estado!: InscripcionEstado;

  @Column({
    name: 'fecha_inscripcion',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  fechaInscripcion!: Date;
}
