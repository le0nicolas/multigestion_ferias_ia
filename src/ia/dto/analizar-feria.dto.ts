import { IsOptional, IsString, MaxLength } from 'class-validator';

export class AnalizarFeriaDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  objetivo?: string;
}
