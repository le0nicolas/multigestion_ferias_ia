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

import { CreateFeriaDto } from './dto/create-feria.dto';
import { UpdateFeriaDto } from './dto/update-feria.dto';
import { FeriasService } from './ferias.service';

@Controller('ferias')
export class FeriasController {
  constructor(private readonly feriasService: FeriasService) {}

  @Get()
  findAll() {
    return this.feriasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.feriasService.findOne(id);
  }

  @Post()
  create(@Body() createFeriaDto: CreateFeriaDto) {
    return this.feriasService.create(createFeriaDto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFeriaDto: UpdateFeriaDto,
  ) {
    return this.feriasService.update(id, updateFeriaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.feriasService.remove(id);
  }
}
