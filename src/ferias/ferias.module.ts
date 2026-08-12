import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FeriaEntity } from './entities/feria.entity';
import { FeriasController } from './ferias.controller';
import { FeriasService } from './ferias.service';

@Module({
  imports: [TypeOrmModule.forFeature([FeriaEntity])],
  controllers: [FeriasController],
  providers: [FeriasService],
  exports: [FeriasService],
})
export class FeriasModule {}
