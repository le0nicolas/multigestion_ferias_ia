import {
  IsBoolean,
  IsString,
  MaxLength,
} from 'class-validator';

export class ResultadoRecomendacionDto {
  @IsString()
  @MaxLength(3000)
  resultadoObtenido!: string;

  @IsBoolean()
  efectiva!: boolean;
}
