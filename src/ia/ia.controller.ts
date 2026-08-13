import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { LearningAgentService } from './agents/learning-agent.service';
import { AnalizarFeriaDto } from './dto/analizar-feria.dto';
import { DecisionRecomendacionDto } from './dto/decision-recomendacion.dto';
import { ResultadoRecomendacionDto } from './dto/resultado-recomendacion.dto';
import { AiOrchestratorService } from './services/ai-orchestrator.service';
import { IaQueryService } from './services/ia-query.service';

@Controller('ia')
export class IaController {
  constructor(
    private readonly orchestrator: AiOrchestratorService,
    private readonly queryService: IaQueryService,
    private readonly learningAgent: LearningAgentService,
  ) {}

  @Post('analizar-feria/:feriaId')
  analizarFeria(
    @Param('feriaId', ParseUUIDPipe)
    feriaId: string,
    @Body() dto: AnalizarFeriaDto,
  ) {
    return this.orchestrator.analizarFeria(
      feriaId,
      dto.objetivo,
    );
  }

  @Get('ejecuciones')
  findAll() {
    return this.queryService.findAll();
  }

  @Get('ejecuciones/:id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.queryService.findOne(id);
  }

  @Patch('recomendaciones/:id/decision')
  registrarDecision(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DecisionRecomendacionDto,
  ) {
    return this.learningAgent.registrarDecision(
      id,
      dto,
    );
  }

  @Patch('recomendaciones/:id/resultado')
  registrarResultado(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResultadoRecomendacionDto,
  ) {
    return this.learningAgent.registrarResultado(
      id,
      dto,
    );
  }
}
