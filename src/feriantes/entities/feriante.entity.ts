import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('feriantes')
export class FerianteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  nombre!: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  apellido!: string;

  @Column({
    type: 'varchar',
    length: 80,
  })
  rubro!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  productos!: string | null;

  @Column({
    name: 'ubicacion_preferida',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  ubicacionPreferida!: string | null;

  @Column({
    name: 'necesidades_especiales',
    type: 'text',
    nullable: true,
  })
  necesidadesEspeciales!: string | null;
}