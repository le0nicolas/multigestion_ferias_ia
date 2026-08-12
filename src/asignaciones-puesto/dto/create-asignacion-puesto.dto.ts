import { IsEnum, IsOptional, IsUUID } from 'class-validator';

import { AsignacionEstado } from '../../common/enums/asignacion-estado.enum';
import { AsignacionOrigen } from '../../common/enums/asignacion-origen.enum';

export class CreateAsignacionPuestoDto {
  @IsUUID()
  inscripcionId!: string;

  @IsUUID()
  puestoId!: string;

  @IsOptional()
  @IsEnum(AsignacionOrigen)
  origen?: AsignacionOrigen;

  @IsOptional()
  @IsEnum(AsignacionEstado)
  estado?: AsignacionEstado;
}
