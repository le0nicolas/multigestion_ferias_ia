import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateFerianteDto {

  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  rubro?: string;

  @IsOptional()
  @IsString()
  productos?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  ubicacionPreferida?: string;

  @IsOptional()
  @IsString()
  necesidadesEspeciales?: string;
}