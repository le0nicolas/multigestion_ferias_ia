import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EjecucionIaEntity } from '../entities/ejecucion-ia.entity';

@Injectable()
export class IaQueryService {
  constructor(
    @InjectRepository(EjecucionIaEntity)
    private readonly ejecucionRepository: Repository<EjecucionIaEntity>,
  ) {}

  findAll(): Promise<EjecucionIaEntity[]> {
    return this.ejecucionRepository.find({
      relations: {
        feria: true,
      },
      order: {
        fecha: 'DESC',
      },
      take: 50,
    });
  }

  async findOne(
    id: string,
  ): Promise<EjecucionIaEntity> {
    const ejecucion =
      await this.ejecucionRepository.findOne({
        where: { id },
        relations: {
          feria: true,
          recomendaciones: true,
        },
      });

    if (!ejecucion) {
      throw new NotFoundException(
        `No se encontró la ejecución de IA con id ${id}`,
      );
    }

    return ejecucion;
  }
}
