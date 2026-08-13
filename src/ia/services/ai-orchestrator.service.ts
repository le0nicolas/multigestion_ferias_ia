import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FeriaEntity } from '../../ferias/entities/feria.entity';
import { AnalyzerAgentService } from '../agents/analyzer-agent.service';
import { CaptureAgentService } from '../agents/capture-agent.service';
import { EvaluatorAgentService } from '../agents/evaluator-agent.service';
import { PlannerAgentService } from '../agents/planner-agent.service';
import { EjecucionIaEstado } from '../enums/ejecucion-ia-estado.enum';
import { RecomendacionIaEstado } from '../enums/recomendacion-ia-estado.enum';
import { EjecucionIaEntity } from '../entities/ejecucion-ia.entity';
import { RecomendacionIaEntity } from '../entities/recomendacion-ia.entity';
import {
  AgentLog,
  AnalyzerResult,
  FeriaIaContext,
  PlannedRecommendation,
} from '../types/ia.types';

@Injectable()
export class AiOrchestratorService {
  constructor(
    @InjectRepository(EjecucionIaEntity)
    private readonly ejecucionRepository: Repository<EjecucionIaEntity>,

    @InjectRepository(RecomendacionIaEntity)
    private readonly recomendacionRepository: Repository<RecomendacionIaEntity>,

    @InjectRepository(FeriaEntity)
    private readonly feriaRepository: Repository<FeriaEntity>,

    private readonly captureAgent: CaptureAgentService,
    private readonly analyzerAgent: AnalyzerAgentService,
    private readonly plannerAgent: PlannerAgentService,
    private readonly evaluatorAgent: EvaluatorAgentService,
  ) {}

  async analizarFeria(
    feriaId: string,
    objetivo?: string,
  ) {
    const feria = await this.feriaRepository.findOneBy({
      id: feriaId,
    });

    if (!feria) {
      throw new NotFoundException(
        `No se encontró la feria con id ${feriaId}`,
      );
    }

    const objetivoFinal =
      objetivo?.trim() ||
      'Analizar la feria y generar recomendaciones útiles sobre organización, asistencia, ocupación, conflictos, clima y distribución de puestos.';

    let ejecucion =
      this.ejecucionRepository.create({
        feria,
        objetivo: objetivoFinal,
        estado: EjecucionIaEstado.INICIADA,
        contexto: null,
        logAgentes: [],
        resultado: null,
      });

    ejecucion =
      await this.ejecucionRepository.save(
        ejecucion,
      );

    const logs: AgentLog[] = [];

    try {
      ejecucion.estado =
        EjecucionIaEstado.EN_PROCESO;

      await this.ejecucionRepository.save(
        ejecucion,
      );

      const contexto =
        await this.runAgent<FeriaIaContext>(
          'CaptureAgent',
          logs,
          () =>
            this.captureAgent.execute(feriaId),
          (resultado) =>
            `${resultado.inscripciones.length} inscripciones, ${resultado.puestos.length} puestos y ${resultado.historicoFerias.length} ferias históricas capturadas`,
        );

      ejecucion.contexto =
        contexto as unknown as Record<
          string,
          unknown
        >;

      ejecucion.logAgentes = logs;

      await this.ejecucionRepository.save(
        ejecucion,
      );

      const analisis =
        await this.runAgent<AnalyzerResult>(
          'AnalyzerAgent',
          logs,
          () =>
            this.analyzerAgent.execute(
              contexto,
              objetivoFinal,
            ),
          (resultado) =>
            `${resultado.riesgos.length} riesgos y ${resultado.patrones.length} patrones detectados`,
        );

      const plan =
        await this.runAgent(
          'PlannerAgent',
          logs,
          () =>
            this.plannerAgent.execute(
              contexto,
              analisis,
              objetivoFinal,
            ),
          (resultado) =>
            `${resultado.recomendaciones.length} recomendaciones propuestas`,
        );

      const recomendacionesValidadas =
        await this.runAgent<
          PlannedRecommendation[]
        >(
          'EvaluatorAgent',
          logs,
          () =>
            this.evaluatorAgent.execute(
              contexto,
              analisis,
              plan.recomendaciones,
            ),
          (resultado) =>
            `${resultado.length} recomendaciones superaron la evaluación`,
        );

      const entidades =
        recomendacionesValidadas.map(
          (recomendacion) =>
            this.recomendacionRepository.create({
              ejecucion,
              tipo: recomendacion.tipo,
              recomendacion:
                recomendacion.recomendacion,
              justificacion:
                recomendacion.justificacion,
              confianza:
                recomendacion.confianza,
              estado:
                RecomendacionIaEstado.PENDIENTE,
              comentarioDecision: null,
              resultadoObtenido: null,
              efectiva: null,
            }),
        );

      const recomendacionesGuardadas =
        entidades.length > 0
          ? await this.recomendacionRepository.save(
              entidades,
            )
          : [];

      ejecucion.estado =
        EjecucionIaEstado.FINALIZADA;
      ejecucion.logAgentes = logs;
      ejecucion.resultado = {
        analisis,
        recomendacionesGeneradas:
          plan.recomendaciones.length,
        recomendacionesValidadas:
          recomendacionesGuardadas.length,
      };

      await this.ejecucionRepository.save(
        ejecucion,
      );

      return {
        ejecucionId: ejecucion.id,
        estado: ejecucion.estado,
        objetivo: ejecucion.objetivo,
        analisis,
        recomendaciones:
          recomendacionesGuardadas.map(
            (recomendacion) => ({
              id: recomendacion.id,
              tipo: recomendacion.tipo,
              recomendacion:
                recomendacion.recomendacion,
              justificacion:
                recomendacion.justificacion,
              confianza:
                recomendacion.confianza,
              estado: recomendacion.estado,
            }),
          ),
      };
    } catch (error) {
      ejecucion.estado = EjecucionIaEstado.ERROR;
      ejecucion.logAgentes = logs;
      ejecucion.resultado = {
        error:
          error instanceof Error
            ? error.message
            : 'Error desconocido',
      };

      await this.ejecucionRepository.save(
        ejecucion,
      );

      if (
        error instanceof
        InternalServerErrorException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error durante el análisis de IA',
      );
    }
  }

  private async runAgent<T>(
    agente: string,
    logs: AgentLog[],
    tarea: () => Promise<T>,
    resumir: (resultado: T) => string,
  ): Promise<T> {
    const inicio = new Date();
    const inicioMs = Date.now();

    try {
      const resultado = await tarea();
      const fin = new Date();

      logs.push({
        agente,
        inicio: inicio.toISOString(),
        fin: fin.toISOString(),
        duracionMs: Date.now() - inicioMs,
        estado: 'OK',
        resumen: resumir(resultado),
      });

      return resultado;
    } catch (error) {
      const fin = new Date();

      logs.push({
        agente,
        inicio: inicio.toISOString(),
        fin: fin.toISOString(),
        duracionMs: Date.now() - inicioMs,
        estado: 'ERROR',
        resumen:
          error instanceof Error
            ? error.message
            : 'Error desconocido',
      });

      throw error;
    }
  }
}
