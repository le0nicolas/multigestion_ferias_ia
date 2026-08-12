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

import { AsignacionesPuestoService } from './asignaciones-puesto.service';
import { CreateAsignacionPuestoDto } from './dto/create-asignacion-puesto.dto';
import { UpdateAsignacionPuestoDto } from './dto/update-asignacion-puesto.dto';

@Controller('asignaciones-puesto')
export class AsignacionesPuestoController {
  constructor(
    private readonly asignacionesPuestoService: AsignacionesPuestoService,
  ) {}

  @Get()
  findAll() {
    return this.asignacionesPuestoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.asignacionesPuestoService.findOne(id);
  }

  @Post()
  create(@Body() createAsignacionDto: CreateAsignacionPuestoDto) {
    return this.asignacionesPuestoService.create(createAsignacionDto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAsignacionDto: UpdateAsignacionPuestoDto,
  ) {
    return this.asignacionesPuestoService.update(id, updateAsignacionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.asignacionesPuestoService.remove(id);
  }
}
