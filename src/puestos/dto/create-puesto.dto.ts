import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePuestoDto {
  @IsUUID()
  feriaId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  codigo!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  sector!: string;

  @IsNumber()
  @Min(0.01)
  ancho!: number;

  @IsNumber()
  @Min(0.01)
  profundidad!: number;

  @IsOptional()
  @IsBoolean()
  accesible?: boolean;

  @IsOptional()
  @IsBoolean()
  habilitado?: boolean;
}
