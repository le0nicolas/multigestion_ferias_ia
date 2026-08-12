import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FerianteEntity } from './entities/feriante.entity';
import { FeriantesController } from './feriantes.controller';
import { FeriantesService } from './feriantes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FerianteEntity,
    ]),
  ],

  controllers: [
    FeriantesController,
  ],

  providers: [
    FeriantesService,
  ],

  exports: [
    FeriantesService,
  ],
})
export class FeriantesModule {}