import { Injectable } from '@nestjs/common';

import {
  AnalyzerResult,
  FeriaIaContext,
} from '../types/ia.types';
import { GroqService } from '../services/groq.service';

const ANALYZER_SCHEMA = {
  type: 'object',
  properties: {
    resumenGeneral: {
      type: 'string',
    },
    riesgos: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tipo: {
            type: 'string',
          },
          descripcion: {
            type: 'string',
          },
          evidencia: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
          severidad: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
          },
        },
        required: [
          'tipo',
          'descripcion',
          'evidencia',
          'severidad',
        ],
        additionalProperties: false,
      },
    },
    patrones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          descripcion: {
            type: 'string',
          },
          evidencia: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
        },
        required: [
          'descripcion',
          'evidencia',
        ],
        additionalProperties: false,
      },
    },
    estimacionVisitantes: {
      type: 'object',
      properties: {
        disponible: {
          type: 'boolean',
        },
        valor: {
          type: 'integer',
          minimum: 0,
        },
        fundamento: {
          type: 'string',
        },
        confianza: {
          type: 'integer',
          minimum: 0,
          maximum: 100,
        },
      },
      required: [
        'disponible',
        'valor',
        'fundamento',
        'confianza',
      ],
      additionalProperties: false,
    },
  },
  required: [
    'resumenGeneral',
    'riesgos',
    'patrones',
    'estimacionVisitantes',
  ],
  additionalProperties: false,
};

@Injectable()
export class AnalyzerAgentService {
  constructor(private readonly groqService: GroqService) {}

  execute(
    contexto: FeriaIaContext,
    objetivo: string,
  ): Promise<AnalyzerResult> {
    const systemPrompt = `
Sos el AnalyzerAgent de Multigestión IA, un sistema para asistir
a organizadores de ferias municipales.

Tu tarea es analizar exclusivamente los datos recibidos.
Detectá riesgos, anomalías y patrones útiles para la organización.

Reglas obligatorias:
- No inventes datos que no estén presentes en el contexto.
- Diferenciá evidencia histórica de simples hipótesis.
- Una ausencia histórica no garantiza una ausencia futura.
- La confianza es un indicador heurístico, no una probabilidad científica.
- Si no hay histórico suficiente para estimar visitantes,
  estimacionVisitantes.disponible debe ser false, valor 0 y confianza 0.
- Para estimar visitantes usá principalmente historicoFerias,
  visitantesReales, ocupacionReal y condiciones comparables.
- Escribí todo en español.
`;

    const userPrompt = `
Objetivo del análisis:
${objetivo}

Contexto capturado desde PostgreSQL:
${JSON.stringify(contexto)}
`;

    return this.groqService.structuredCompletion<AnalyzerResult>(
      'multigestion_analyzer',
      ANALYZER_SCHEMA,
      systemPrompt,
      userPrompt,
    );
  }
}
