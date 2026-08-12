import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { FeriaEstado } from '../../common/enums/feria-estado.enum';

export class CreateFeriaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  nombre!: string;

  @IsDateString()
  fecha!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  lugar!: string;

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
