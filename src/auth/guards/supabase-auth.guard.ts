import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';
import { SupabaseAuthClientService } from '../supabase-auth-client.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabaseAuthClient: SupabaseAuthClientService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) return true;

    const request =
      context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Debe enviar un token Bearer');
    }

    const token = authorization.substring('Bearer '.length).trim();

    const {
      data: { user },
      error,
    } = await this.supabaseAuthClient.client.auth.getUser(token);

    if (error || !user) {
      throw new UnauthorizedException('Token inválido o vencido');
    }

    request.authUser = user;
    return true;
  }
}
