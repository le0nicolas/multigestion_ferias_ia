import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { RecomendacionIaEstado } from '../enums/recomendacion-ia-estado.enum';

export class DecisionRecomendacionDto {
  @IsIn([
    RecomendacionIaEstado.ACEPTADA,
    RecomendacionIaEstado.MODIFICADA,
    RecomendacionIaEstado.RECHAZADA,
  ])
  estado!:
    | RecomendacionIaEstado.ACEPTADA
    | RecomendacionIaEstado.MODIFICADA
    | RecomendacionIaEstado.RECHAZADA;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comentarioDecision?: string;
}
