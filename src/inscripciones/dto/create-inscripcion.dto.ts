import { IsEnum, IsOptional, IsUUID } from 'class-validator';

import { InscripcionEstado } from '../../common/enums/inscripcion-estado.enum';

export class CreateInscripcionDto {
  @IsUUID()
  feriaId!: string;

  @IsUUID()
  ferianteId!: string;

  @IsOptional()
  @IsEnum(InscripcionEstado)
  estado?: InscripcionEstado;
}
