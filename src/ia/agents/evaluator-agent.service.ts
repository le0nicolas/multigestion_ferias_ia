import { Injectable } from '@nestjs/common';

import {
  AnalyzerResult,
  EvaluatorResult,
  FeriaIaContext,
  PlannedRecommendation,
} from '../types/ia.types';
import { GroqService } from '../services/groq.service';

const EVALUATOR_SCHEMA = {
  type: 'object',
  properties: {
    evaluaciones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          indice: {
            type: 'integer',
            minimum: 0,
          },
          valida: {
            type: 'boolean',
          },
          motivo: {
            type: 'string',
          },
          confianzaAjustada: {
            type: 'integer',
            minimum: 0,
            maximum: 100,
          },
        },
        required: [
          'indice',
          'valida',
          'motivo',
          'confianzaAjustada',
        ],
        additionalProperties: false,
      },
    },
  },
  required: ['evaluaciones'],
  additionalProperties: false,
};

@Injectable()
export class EvaluatorAgentService {
  constructor(private readonly groqService: GroqService) {}

  async execute(
    contexto: FeriaIaContext,
    analisis: AnalyzerResult,
    recomendaciones: PlannedRecommendation[],
  ): Promise<PlannedRecommendation[]> {
    if (recomendaciones.length === 0) {
      return [];
    }

    const systemPrompt = `
Sos el EvaluatorAgent de Multigestión IA.

Revisá cada recomendación contra los datos reales.
Tu objetivo es reducir alucinaciones y recomendaciones no respaldadas.

Reglas:
- Evaluá todos los índices recibidos.
- Marcá valida=false si la recomendación usa datos inexistentes,
  contradice el contexto o presenta una hipótesis como un hecho.
- Bajá la confianza cuando la evidencia sea débil.
- La confianza nunca es una probabilidad científica.
- No agregues recomendaciones nuevas.
- Escribí el motivo en español.
`;

    const userPrompt = `
Contexto:
${JSON.stringify(contexto)}

Análisis:
${JSON.stringify(analisis)}

Recomendaciones a evaluar:
${JSON.stringify(
  recomendaciones.map((recomendacion, indice) => ({
    indice,
    ...recomendacion,
  })),
)}
`;

    const evaluacion =
      await this.groqService.structuredCompletion<EvaluatorResult>(
        'multigestion_evaluator',
        EVALUATOR_SCHEMA,
        systemPrompt,
        userPrompt,
      );

    const evaluacionesPorIndice = new Map(
      evaluacion.evaluaciones.map((item) => [
        item.indice,
        item,
      ]),
    );

    return recomendaciones
      .map((recomendacion, indice) => {
        const evaluacionItem =
          evaluacionesPorIndice.get(indice);

        if (!evaluacionItem?.valida) {
          return null;
        }

        return {
          ...recomendacion,
          confianza: Math.max(
            0,
            Math.min(
              100,
              Math.min(
                recomendacion.confianza,
                evaluacionItem.confianzaAjustada,
              ),
            ),
          ),
        };
      })
      .filter(
        (
          recomendacion,
        ): recomendacion is PlannedRecommendation =>
          recomendacion !== null,
      );
  }
}
