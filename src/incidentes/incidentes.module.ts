import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { IncidenteEntity } from './entities/incidente.entity';
import { IncidentesController } from './incidentes.controller';
import { IncidentesService } from './incidentes.service';

@Module({
  imports: [TypeOrmModule.forFeature([IncidenteEntity, InscripcionEntity])],
  controllers: [IncidentesController],
  providers: [IncidentesService],
  exports: [IncidentesService],
})
export class IncidentesModule {}
