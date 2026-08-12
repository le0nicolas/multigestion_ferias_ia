import { IsEmail, MaxLength } from 'class-validator';

export class ResendConfirmationDto {
  @IsEmail()
  @MaxLength(180)
  email!: string;
}
