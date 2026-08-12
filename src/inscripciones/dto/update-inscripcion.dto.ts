import { IsEnum, IsOptional, IsUUID } from 'class-validator';

import { InscripcionEstado } from '../../common/enums/inscripcion-estado.enum';

export class UpdateInscripcionDto {
  @IsOptional()
  @IsUUID()
  feriaId?: string;

  @IsOptional()
  @IsUUID()
  ferianteId?: string;

  @IsOptional()
  @IsEnum(InscripcionEstado)
  estado?: InscripcionEstado;
}
