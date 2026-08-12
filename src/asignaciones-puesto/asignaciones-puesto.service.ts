import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { isPostgresUniqueViolation } from '../common/utils/postgres-error.util';
import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { PuestoEntity } from '../puestos/entities/puesto.entity';
import { CreateAsignacionPuestoDto } from './dto/create-asignacion-puesto.dto';
import { UpdateAsignacionPuestoDto } from './dto/update-asignacion-puesto.dto';
import { AsignacionPuestoEntity } from './entities/asignacion-puesto.entity';

@Injectable()
export class AsignacionesPuestoService {
  constructor(
    @InjectRepository(AsignacionPuestoEntity)
    private readonly asignacionRepository: Repository<AsignacionPuestoEntity>,

    @InjectRepository(InscripcionEntity)
    private readonly inscripcionRepository: Repository<InscripcionEntity>,

    @InjectRepository(PuestoEntity)
    private readonly puestoRepository: Repository<PuestoEntity>,
  ) {}

  findAll(): Promise<AsignacionPuestoEntity[]> {
    return this.asignacionRepository.find({
      relations: {
        inscripcion: true,
        puesto: true,
      },
    });
  }

  async findOne(id: string): Promise<AsignacionPuestoEntity> {
    const asignacion = await this.asignacionRepository.findOne({
      where: { id },
      relations: {
        inscripcion: {
          feria: true,
        },
        puesto: {
          feria: true,
        },
      },
    });

    if (!asignacion) {
      throw new NotFoundException(
        `No se encontró la asignación con id ${id}`,
      );
    }

    return asignacion;
  }

  async create(
    createAsignacionDto: CreateAsignacionPuestoDto,
  ): Promise<AsignacionPuestoEntity> {
    const inscripcion = await this.getInscripcion(
      createAsignacionDto.inscripcionId,
    );
    const puesto = await this.getPuesto(createAsignacionDto.puestoId);

    this.validarMismaFeria(inscripcion, puesto);

    const asignacion = this.asignacionRepository.create({
      inscripcion,
      puesto,
      origen: createAsignacionDto.origen,
      estado: createAsignacionDto.estado,
    });

    try {
      return await this.asignacionRepository.save(asignacion);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'La inscripción o el puesto ya tienen una asignación',
        );
      }

      throw error;
    }
  }

  async update(
    id: string,
    updateAsignacionDto: UpdateAsignacionPuestoDto,
  ): Promise<AsignacionPuestoEntity> {
    const asignacion = await this.findOne(id);
    const { inscripcionId, puestoId, ...datos } = updateAsignacionDto;

    const inscripcion = inscripcionId
      ? await this.getInscripcion(inscripcionId)
      : asignacion.inscripcion;

    const puesto = puestoId
      ? await this.getPuesto(puestoId)
      : asignacion.puesto;

    this.validarMismaFeria(inscripcion, puesto);

    Object.assign(asignacion, datos);
    asignacion.inscripcion = inscripcion;
    asignacion.puesto = puesto;

    try {
      return await this.asignacionRepository.save(asignacion);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ConflictException(
          'La inscripción o el puesto ya tienen una asignación',
        );
      }

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const asignacion = await this.findOne(id);
    await this.asignacionRepository.remove(asignacion);
  }

  private async getInscripcion(id: string): Promise<InscripcionEntity> {
    const inscripcion = await this.inscripcionRepository.findOne({
      where: { id },
      relations: {
        feria: true,
      },
    });

    if (!inscripcion) {
      throw new NotFoundException(
        `No se encontró la inscripción con id ${id}`,
      );
    }

    return inscripcion;
  }

  private async getPuesto(id: string): Promise<PuestoEntity> {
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

  private validarMismaFeria(
    inscripcion: InscripcionEntity,
    puesto: PuestoEntity,
  ): void {
    if (inscripcion.feria.id !== puesto.feria.id) {
      throw new BadRequestException(
        'El puesto y la inscripción deben pertenecer a la misma feria',
      );
    }
  }
}
