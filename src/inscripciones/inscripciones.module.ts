import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FeriaEntity } from '../ferias/entities/feria.entity';
import { FerianteEntity } from '../feriantes/entities/feriante.entity';
import { InscripcionEntity } from './entities/inscripcion.entity';
import { InscripcionesController } from './inscripciones.controller';
import { InscripcionesService } from './inscripciones.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InscripcionEntity,
      FeriaEntity,
      FerianteEntity,
    ]),
  ],
  controllers: [InscripcionesController],
  providers: [InscripcionesService],
  exports: [InscripcionesService],
})
export class InscripcionesModule {}
