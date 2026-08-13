import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AsignacionPuestoEntity } from '../asignaciones-puesto/entities/asignacion-puesto.entity';
import { AsistenciaEntity } from '../asistencias/entities/asistencia.entity';
import { FeriaEntity } from '../ferias/entities/feria.entity';
import { IncidenteEntity } from '../incidentes/entities/incidente.entity';
import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { PuestoEntity } from '../puestos/entities/puesto.entity';
import { AnalyzerAgentService } from './agents/analyzer-agent.service';
import { CaptureAgentService } from './agents/capture-agent.service';
import { EvaluatorAgentService } from './agents/evaluator-agent.service';
import { LearningAgentService } from './agents/learning-agent.service';
import { PlannerAgentService } from './agents/planner-agent.service';
import { EjecucionIaEntity } from './entities/ejecucion-ia.entity';
import { RecomendacionIaEntity } from './entities/recomendacion-ia.entity';
import { IaController } from './ia.controller';
import { AiOrchestratorService } from './services/ai-orchestrator.service';
import { GroqService } from './services/groq.service';
import { IaQueryService } from './services/ia-query.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FeriaEntity,
      PuestoEntity,
      InscripcionEntity,
      AsignacionPuestoEntity,
      AsistenciaEntity,
      IncidenteEntity,
      EjecucionIaEntity,
      RecomendacionIaEntity,
    ]),
  ],
  controllers: [IaController],
  providers: [
    GroqService,
    CaptureAgentService,
    AnalyzerAgentService,
    PlannerAgentService,
    EvaluatorAgentService,
    LearningAgentService,
    AiOrchestratorService,
    IaQueryService,
  ],
  exports: [AiOrchestratorService],
})
export class IaModule {}
