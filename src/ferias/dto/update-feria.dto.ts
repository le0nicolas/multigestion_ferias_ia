import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { FeriaEstado } from '../../common/enums/feria-estado.enum';

export class UpdateFeriaDto {
  @IsOptional()
  @IsString()
  @MaxLength(180)
  nombre?: string;

  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  lugar?: string;

  @IsOptional()
  @IsEnum(FeriaEstado)
  estado?: FeriaEstado;

  @IsOptional()
  @IsNumber()
  temperatura?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  probabilidadLluvia?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  visitantesEstimados?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  visitantesReales?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  ocupacionEstimada?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  ocupacionReal?: number;
}
