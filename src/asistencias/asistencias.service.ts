import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { isPostgresUniqueViolation } from '../common/utils/postgres-error.util';
import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { CreateAsistenciaDto } from './dto/create-asistencia.dto';
import { UpdateAsistenciaDto } from './dto/update-asistencia.dto';
import { AsistenciaEntity } from './entities/asistencia.entity';

@Injectable()
export class AsistenciasService {
  constructor(
    @InjectRepository(AsistenciaEntity)
    private readonly asistenciaRepository: Repository<AsistenciaEntity>,

    @InjectRepository(InscripcionEntity)
    private readonly inscripcionRepository: Repository<InscripcionEntity>,
  ) {}

  findAll(): Promise<AsistenciaEntity[]> {
    return this.asistenciaRepository.find({
      relations: {
        inscripcion: true,
      },
    });
  }

  async findOne(id: string): Promise<AsistenciaEntity> {
    const asistencia = await this.asistenciaRepository.findOne({
      where: { id },
      relations: {
        inscripcion: true,
      },
    });

    if (!asistencia) {
      throw new NotFoundException(
        `No se encontró la asistencia con id ${id}`,
      );
    }

    return asistencia;
  }

  async create(
    createAsistenciaDto: CreateAsistenciaDto,
  ): Promise<AsistenciaEntity> {
    const inscripcion = await this.getInscripcion(
      createAsistenciaDto.inscripcionId,
    );

    const asistencia = this.asistenciaRepository.create({
      inscripcion,
      estado: createAsistenciaDto.estado,
      horaLlegada: createAsistenciaDto.horaLlegada
        ? new Date(createAsistenciaDto.horaLlegada)
        : null,
    });

    try {
      return await this.asistenciaRepository.save(asistencia);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'La inscripción ya tiene una asistencia registrada',
        );
      }

      throw error;
    }
  }

  async update(
    id: string,
    updateAsistenciaDto: UpdateAsistenciaDto,
  ): Promise<AsistenciaEntity> {
    const asistencia = await this.findOne(id);
    const { inscripcionId, horaLlegada, ...datos } = updateAsistenciaDto;

    Object.assign(asistencia, datos);

    if (inscripcionId) {
      asistencia.inscripcion = await this.getInscripcion(inscripcionId);
    }

    if (horaLlegada !== undefined) {
      asistencia.horaLlegada = horaLlegada ? new Date(horaLlegada) : null;
    }

    try {
      return await this.asistenciaRepository.save(asistencia);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'La inscripción ya tiene una asistencia registrada',
        );
      }

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const asistencia = await this.findOne(id);
    await this.asistenciaRepository.remove(asistencia);
  }

  private async getInscripcion(id: string): Promise<InscripcionEntity> {
    const inscripcion = await this.inscripcionRepository.findOneBy({ id });

    if (!inscripcion) {
      throw new NotFoundException(
        `No se encontró la inscripción con id ${id}`,
      );
    }

    return inscripcion;
  }
}
