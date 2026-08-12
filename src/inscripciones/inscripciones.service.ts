import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { isPostgresUniqueViolation } from '../common/utils/postgres-error.util';
import { FeriaEntity } from '../ferias/entities/feria.entity';
import { FerianteEntity } from '../feriantes/entities/feriante.entity';
import { CreateInscripcionDto } from './dto/create-inscripcion.dto';
import { UpdateInscripcionDto } from './dto/update-inscripcion.dto';
import { InscripcionEntity } from './entities/inscripcion.entity';

@Injectable()
export class InscripcionesService {
  constructor(
    @InjectRepository(InscripcionEntity)
    private readonly inscripcionRepository: Repository<InscripcionEntity>,

    @InjectRepository(FeriaEntity)
    private readonly feriaRepository: Repository<FeriaEntity>,

    @InjectRepository(FerianteEntity)
    private readonly ferianteRepository: Repository<FerianteEntity>,
  ) {}

  findAll(): Promise<InscripcionEntity[]> {
    return this.inscripcionRepository.find({
      relations: {
        feria: true,
        feriante: true,
      },
      order: {
        fechaInscripcion: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<InscripcionEntity> {
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { id },
      relations: {
        feria: true,
        feriante: true,
      },
    });

    if (!inscripcion) {
      throw new NotFoundException(
        `No se encontró la inscripción con id ${id}`,
      );
    }

    return inscripcion;
  }

  async create(
    createInscripcionDto: CreateInscripcionDto,
  ): Promise<InscripcionEntity> {
    const feria = await this.getFeria(createInscripcionDto.feriaId);
    const feriante = await this.getFeriante(createInscripcionDto.ferianteId);

    const inscripcion = this.inscripcionRepository.create({
      feria,
      feriante,
      estado: createInscripcionDto.estado,
    });

    try {
      return await this.inscripcionRepository.save(inscripcion);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'El feriante ya está inscripto en esta feria',
        );
      }

      throw error;
    }
  }

  async update(
    id: string,
    updateInscripcionDto: UpdateInscripcionDto,
  ): Promise<InscripcionEntity> {
    const inscripcion = await this.findOne(id);
    const { feriaId, ferianteId, ...datos } = updateInscripcionDto;

    Object.assign(inscripcion, datos);

    if (feriaId) {
      inscripcion.feria = await this.getFeria(feriaId);
    }

    if (ferianteId) {
      inscripcion.feriante = await this.getFeriante(ferianteId);
    }

    try {
      return await this.inscripcionRepository.save(inscripcion);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'El feriante ya está inscripto en esta feria',
        );
      }

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const inscripcion = await this.findOne(id);
    await this.inscripcionRepository.remove(inscripcion);
  }

  private async getFeria(id: string): Promise<FeriaEntity> {
    const feria = await this.feriaRepository.findOneBy({ id });

    if (!feria) {
      throw new NotFoundException(`No se encontró la feria con id ${id}`);
    }

    return feria;
  }

  private async getFeriante(id: string): Promise<FerianteEntity> {
    const feriante = await this.ferianteRepository.findOneBy({ id });

    if (!feriante) {
      throw new NotFoundException(`No se encontró el feriante con id ${id}`);
    }

    return feriante;
  }
}
