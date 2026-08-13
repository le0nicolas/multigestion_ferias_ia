import { Injectable } from '@nestjs/common';

import { RecomendacionIaTipo } from '../enums/recomendacion-ia-tipo.enum';
import {
  AnalyzerResult,
  FeriaIaContext,
  PlannerResult,
} from '../types/ia.types';
import { GroqService } from '../services/groq.service';

const TIPOS = Object.values(
  RecomendacionIaTipo,
);

const PLANNER_SCHEMA = {
  type: 'object',
  properties: {
    recomendaciones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tipo: {
            type: 'string',
            enum: TIPOS,
          },
          recomendacion: {
            type: 'string',
          },
          justificacion: {
            type: 'string',
          },
          confianza: {
            type: 'integer',
            minimum: 0,
            maximum: 100,
          },
        },
        required: [
          'tipo',
          'recomendacion',
          'justificacion',
          'confianza',
        ],
        additionalProperties: false,
      },
    },
  },
  required: ['recomendaciones'],
  additionalProperties: false,
};

@Injectable()
export class PlannerAgentService {
  constructor(private readonly groqService: GroqService) {}

  execute(
    contexto: FeriaIaContext,
    analisis: AnalyzerResult,
    objetivo: string,
  ): Promise<PlannerResult> {
    const systemPrompt = `
Sos el PlannerAgent de Multigestión IA.

A partir del contexto real y del análisis previo, generá acciones concretas
para el organizador de la feria.

Tipos permitidos:
INASISTENCIA, REUBICACION, OCUPACION, CONFLICTO, CLIMA,
ORGANIZACION, OTRO.

Reglas:
- Generá solamente recomendaciones accionables y justificadas.
- No inventes feriantes, puestos, incidentes ni estadísticas.
- No afirmes como certeza un riesgo predictivo.
- No generes una reubicación si no existe información suficiente
  sobre puesto, preferencias o necesidades.
- Usá memoriaRecomendaciones como memoria contextual:
  podés aprovechar resultados previos, pero no copiarlos sin revisar
  si aplican al contexto actual.
- Máximo 8 recomendaciones.
- Si no existe evidencia suficiente, devolvé menos recomendaciones.
- La confianza es heurística y debe estar entre 0 y 100.
- Escribí en español.
`;

    const userPrompt = `
Objetivo:
${objetivo}

Contexto:
${JSON.stringify(contexto)}

Resultado del AnalyzerAgent:
${JSON.stringify(analisis)}
`;

    return this.groqService
      .structuredCompletion<PlannerResult>(
        'multigestion_planner',
        PLANNER_SCHEMA,
        systemPrompt,
        userPrompt,
      )
      .then((resultado) => ({
        recomendaciones:
          resultado.recomendaciones.slice(0, 8),
      }));
  }
}
