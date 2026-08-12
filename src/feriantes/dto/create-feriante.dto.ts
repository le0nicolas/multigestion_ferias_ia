import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateFerianteDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellido!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  rubro!: string;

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