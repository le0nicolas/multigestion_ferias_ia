import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { FeriantesService } from './feriantes.service';

import { CreateFerianteDto } from './dto/create-feriante.dto';
import { UpdateFerianteDto } from './dto/update-feriante.dto';

@Controller('feriantes')
export class FeriantesController {

  constructor(
    private readonly feriantesService: FeriantesService,
  ) {}

  /**
   * GET /feriantes
   */
  @Get()
  findAll() {
    return this.feriantesService.findAll();
  }

  /**
   * GET /feriantes/:id
   */
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.feriantesService.findOne(id);
  }

  /**
   * POST /feriantes
   */
  @Post()
  create(
    @Body() createFerianteDto: CreateFerianteDto,
  ) {
    return this.feriantesService.create(
      createFerianteDto,
    );
  }

  /**
   * PATCH /feriantes/:id
   */
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFerianteDto: UpdateFerianteDto,
  ) {
    return this.feriantesService.update(
      id,
      updateFerianteDto,
    );
  }

  /**
   * DELETE /feriantes/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.feriantesService.remove(id);
  }
}