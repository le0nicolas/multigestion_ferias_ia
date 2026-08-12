import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsUUID,
} from 'class-validator';

import { AsistenciaEstado } from '../../common/enums/asistencia-estado.enum';

export class CreateAsistenciaDto {
  @IsUUID()
  inscripcionId!: string;

  @IsEnum(AsistenciaEstado)
  estado!: AsistenciaEstado;

  @IsOptional()
  @IsDateString()
  horaLlegada?: string | null;
}
