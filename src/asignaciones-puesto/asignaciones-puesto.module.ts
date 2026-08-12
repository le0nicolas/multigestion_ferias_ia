import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { PuestoEntity } from '../puestos/entities/puesto.entity';
import { AsignacionesPuestoController } from './asignaciones-puesto.controller';
import { AsignacionesPuestoService } from './asignaciones-puesto.service';
import { AsignacionPuestoEntity } from './entities/asignacion-puesto.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AsignacionPuestoEntity,
      InscripcionEntity,
      PuestoEntity,
    ]),
  ],
  controllers: [AsignacionesPuestoController],
  providers: [AsignacionesPuestoService],
  exports: [AsignacionesPuestoService],
})
export class AsignacionesPuestoModule {}
