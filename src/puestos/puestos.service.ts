import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { isPostgresUniqueViolation } from '../common/utils/postgres-error.util';
import { FeriaEntity } from '../ferias/entities/feria.entity';
import { CreatePuestoDto } from './dto/create-puesto.dto';
import { UpdatePuestoDto } from './dto/update-puesto.dto';
import { PuestoEntity } from './entities/puesto.entity';

@Injectable()
export class PuestosService {
  constructor(
    @InjectRepository(PuestoEntity)
    private readonly puestoRepository: Repository<PuestoEntity>,

    @InjectRepository(FeriaEntity)
    private readonly feriaRepository: Repository<FeriaEntity>,
  ) {}

  findAll(): Promise<PuestoEntity[]> {
    return this.puestoRepository.find({
      relations: {
        feria: true,
      },
      order: {
        sector: 'ASC',
        codigo: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<PuestoEntity> {
    const puesto = await this.puestoRepository.findOne({
      where: { id },
      relations: {
        feria: true,
      },
    });

    if (!puesto) {
      throw new NotFoundException(`No se encontró el puesto con id ${id}`);
    }

    return puesto;
  }

  async create(createPuestoDto: CreatePuestoDto): Promise<PuestoEntity> {
    const feria = await this.getFeria(createPuestoDto.feriaId);

    const puesto = this.puestoRepository.create({
      feria,
      codigo: createPuestoDto.codigo,
      sector: createPuestoDto.sector,
      ancho: createPuestoDto.ancho,
      profundidad: createPuestoDto.profundidad,
      accesible: createPuestoDto.accesible ?? false,
      habilitado: createPuestoDto.habilitado ?? true,
    });

    try {
      return await this.puestoRepository.save(puesto);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'Ya existe un puesto con ese código en la feria seleccionada',
        );
      }

      throw error;
    }
  }

  async update(
    id: string,
    updatePuestoDto: UpdatePuestoDto,
  ): Promise<PuestoEntity> {
    const puesto = await this.findOne(id);
    const { feriaId, ...datos } = updatePuestoDto;

    Object.assign(puesto, datos);

    if (feriaId) {
      puesto.feria = await this.getFeria(feriaId);
    }

    try {
      return await this.puestoRepository.save(puesto);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'Ya existe un puesto con ese código en la feria seleccionada',
        );
      }

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const puesto = await this.findOne(id);
    await this.puestoRepository.remove(puesto);
  }

  private async getFeria(id: string): Promise<FeriaEntity> {
    const feria = await this.feriaRepository.findOneBy({ id });

    if (!feria) {
      throw new NotFoundException(`No se encontró la feria con id ${id}`);
    }

    return feria;
  }
}
