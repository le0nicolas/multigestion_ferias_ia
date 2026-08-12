import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdatePuestoDto {
  @IsOptional()
  @IsUUID()
  feriaId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  codigo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  sector?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  ancho?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  profundidad?: number;

  @IsOptional()
  @IsBoolean()
  accesible?: boolean;

  @IsOptional()
  @IsBoolean()
  habilitado?: boolean;
}
