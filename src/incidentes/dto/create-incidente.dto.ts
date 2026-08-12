import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import { IncidenteTipo } from '../../common/enums/incidente-tipo.enum';

export class CreateIncidenteDto {
  @IsUUID()
  inscripcionId!: string;

  @IsEnum(IncidenteTipo)
  tipo!: IncidenteTipo;

  @IsString()
  @IsNotEmpty()
  descripcion!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  gravedad?: number;

  @IsOptional()
  @IsBoolean()
  resuelto?: boolean;
}
