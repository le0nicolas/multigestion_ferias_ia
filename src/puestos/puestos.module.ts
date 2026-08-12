import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FeriaEntity } from '../ferias/entities/feria.entity';
import { PuestoEntity } from './entities/puesto.entity';
import { PuestosController } from './puestos.controller';
import { PuestosService } from './puestos.service';

@Module({
  imports: [TypeOrmModule.forFeature([PuestoEntity, FeriaEntity])],
  controllers: [PuestosController],
  providers: [PuestosService],
  exports: [PuestosService],
})
export class PuestosModule {}
