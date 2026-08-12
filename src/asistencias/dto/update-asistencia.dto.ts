import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsUUID,
} from 'class-validator';

import { AsistenciaEstado } from '../../common/enums/asistencia-estado.enum';

export class UpdateAsistenciaDto {
  @IsOptional()
  @IsUUID()
  inscripcionId?: string;

  @IsOptional()
  @IsEnum(AsistenciaEstado)
  estado?: AsistenciaEstado;

  @IsOptional()
  @IsDateString()
  horaLlegada?: string | null;
}
