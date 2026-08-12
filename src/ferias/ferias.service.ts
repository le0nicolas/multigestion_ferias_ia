import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateFeriaDto } from './dto/create-feria.dto';
import { UpdateFeriaDto } from './dto/update-feria.dto';
import { FeriaEntity } from './entities/feria.entity';

@Injectable()
export class FeriasService {
  constructor(
    @InjectRepository(FeriaEntity)
    private readonly feriaRepository: Repository<FeriaEntity>,
  ) {}

  findAll(): Promise<FeriaEntity[]> {
    return this.feriaRepository.find({
      order: {
        fecha: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<FeriaEntity> {
    const feria = await this.feriaRepository.findOneBy({ id });

    if (!feria) {
      throw new NotFoundException(`No se encontró la feria con id ${id}`);
    }

    return feria;
  }

  async create(createFeriaDto: CreateFeriaDto): Promise<FeriaEntity> {
    const feria = this.feriaRepository.create({
      ...createFeriaDto,
      temperatura: createFeriaDto.temperatura ?? null,
      probabilidadLluvia: createFeriaDto.probabilidadLluvia ?? null,
      visitantesEstimados: createFeriaDto.visitantesEstimados ?? null,
      visitantesReales: createFeriaDto.visitantesReales ?? null,
      ocupacionEstimada: createFeriaDto.ocupacionEstimada ?? null,
      ocupacionReal: createFeriaDto.ocupacionReal ?? null,
    });

    return this.feriaRepository.save(feria);
  }

  async update(
    id: string,
    updateFeriaDto: UpdateFeriaDto,
  ): Promise<FeriaEntity> {
    const feria = await this.findOne(id);

    Object.assign(feria, updateFeriaDto);

    return this.feriaRepository.save(feria);
  }

  async remove(id: string): Promise<void> {
    const feria = await this.findOne(id);
    await this.feriaRepository.remove(feria);
  }
}
