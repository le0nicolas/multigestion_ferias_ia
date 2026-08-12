import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { AsistenciasController } from './asistencias.controller';
import { AsistenciasService } from './asistencias.service';
import { AsistenciaEntity } from './entities/asistencia.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AsistenciaEntity, InscripcionEntity])],
  controllers: [AsistenciasController],
  providers: [AsistenciasService],
  exports: [AsistenciasService],
})
export class AsistenciasModule {}
