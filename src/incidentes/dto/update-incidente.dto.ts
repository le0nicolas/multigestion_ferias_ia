import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import { IncidenteTipo } from '../../common/enums/incidente-tipo.enum';

export class UpdateIncidenteDto {
  @IsOptional()
  @IsUUID()
  inscripcionId?: string;

  @IsOptional()
  @IsEnum(IncidenteTipo)
  tipo?: IncidenteTipo;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  gravedad?: number;

  @IsOptional()
  @IsBoolean()
  resuelto?: boolean;
}
