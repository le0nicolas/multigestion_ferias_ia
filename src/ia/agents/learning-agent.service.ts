import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DecisionRecomendacionDto } from '../dto/decision-recomendacion.dto';
import { ResultadoRecomendacionDto } from '../dto/resultado-recomendacion.dto';
import { RecomendacionIaEstado } from '../enums/recomendacion-ia-estado.enum';
import { RecomendacionIaEntity } from '../entities/recomendacion-ia.entity';

@Injectable()
export class LearningAgentService {
  constructor(
    @InjectRepository(RecomendacionIaEntity)
    private readonly recomendacionRepository: Repository<RecomendacionIaEntity>,
  ) {}

  async registrarDecision(
    id: string,
    dto: DecisionRecomendacionDto,
  ): Promise<RecomendacionIaEntity> {
    const recomendacion =
      await this.getRecomendacion(id);

    if (
      dto.estado ===
        RecomendacionIaEstado.MODIFICADA &&
      !dto.comentarioDecision?.trim()
    ) {
      throw new BadRequestException(
        'Si la recomendación fue modificada, indicá qué modificación realizó el organizador',
      );
    }

    recomendacion.estado = dto.estado;
    recomendacion.comentarioDecision =
      dto.comentarioDecision?.trim() || null;

    return this.recomendacionRepository.save(
      recomendacion,
    );
  }

  async registrarResultado(
    id: string,
    dto: ResultadoRecomendacionDto,
  ): Promise<RecomendacionIaEntity> {
    const recomendacion =
      await this.getRecomendacion(id);

    if (
      recomendacion.estado ===
      RecomendacionIaEstado.PENDIENTE
    ) {
      throw new BadRequestException(
        'Primero debe registrarse la decisión del organizador',
      );
    }

    recomendacion.resultadoObtenido =
      dto.resultadoObtenido.trim();
    recomendacion.efectiva = dto.efectiva;

    return this.recomendacionRepository.save(
      recomendacion,
    );
  }

  private async getRecomendacion(
    id: string,
  ): Promise<RecomendacionIaEntity> {
    const recomendacion =
      await this.recomendacionRepository.findOne({
        where: { id },
        relations: {
          ejecucion: {
            feria: true,
          },
        },
      });

    if (!recomendacion) {
      throw new NotFoundException(
        `No se encontró la recomendación con id ${id}`,
      );
    }

    return recomendacion;
  }
}
