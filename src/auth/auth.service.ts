import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { UsuarioEntity } from '../usuarios/entities/usuario.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendConfirmationDto } from './dto/resend-confirmation.dto';
import { SupabaseAuthClientService } from './supabase-auth-client.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabaseAuthClient: SupabaseAuthClientService,
    private readonly configService: ConfigService,
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

  private getRedirectUrl(): string {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:5173';

    return `${frontendUrl}/login?emailConfirmed=true`;
  }

  async register(dto: RegisterDto) {
    const { data, error } =
      await this.supabaseAuthClient.client.auth.signUp({
        email: dto.email.trim().toLowerCase(),
        password: dto.password,
        options: {
          data: {
            nombre: dto.nombre.trim(),
            apellido: dto.apellido.trim(),
          },
          emailRedirectTo: this.getRedirectUrl(),
        },
      });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return {
      message:
        'Registro realizado. Revisá tu correo para confirmar la cuenta antes de iniciar sesión.',
      userId: data.user?.id ?? null,
      email: data.user?.email ?? dto.email.trim().toLowerCase(),
      emailConfirmado: Boolean(data.user?.email_confirmed_at),
    };
  }

  async login(dto: LoginDto) {
    const { data, error } =
      await this.supabaseAuthClient.client.auth.signInWithPassword({
        email: dto.email.trim().toLowerCase(),
        password: dto.password,
      });

    if (error) {
      if (error.code === 'email_not_confirmed') {
        throw new UnauthorizedException(
          'Primero tenés que confirmar tu cuenta desde el correo recibido.',
        );
      }

      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    if (!data.session || !data.user) {
      throw new UnauthorizedException('No se pudo crear la sesión');
    }

    const perfil = await this.usuarioRepository.findOneBy({
      id: data.user.id,
    });

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      tokenType: data.session.token_type,
      expiresIn: data.session.expires_in,
      user: {
        id: data.user.id,
        email: data.user.email,
        emailConfirmado: Boolean(data.user.email_confirmed_at),
        nombre: perfil?.nombre ?? data.user.user_metadata?.nombre ?? null,
        apellido: perfil?.apellido ?? data.user.user_metadata?.apellido ?? null,
      },
    };
  }

  async resendConfirmation(dto: ResendConfirmationDto) {
    const { error } =
      await this.supabaseAuthClient.client.auth.resend({
        type: 'signup',
        email: dto.email.trim().toLowerCase(),
        options: {
          emailRedirectTo: this.getRedirectUrl(),
        },
      });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return {
      message:
        'Si la cuenta está pendiente de confirmación, se envió un nuevo correo.',
    };
  }

  async me(userId: string) {
    const usuario = await this.usuarioRepository.findOneBy({ id: userId });

    if (!usuario) {
      throw new NotFoundException(
        'No se encontró el perfil del usuario autenticado',
      );
    }

    return usuario;
  }
}
