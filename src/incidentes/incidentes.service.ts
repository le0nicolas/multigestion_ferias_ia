import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { InscripcionEntity } from '../inscripciones/entities/inscripcion.entity';
import { CreateIncidenteDto } from './dto/create-incidente.dto';
import { UpdateIncidenteDto } from './dto/update-incidente.dto';
import { IncidenteEntity } from './entities/incidente.entity';

@Injectable()
export class IncidentesService {
  constructor(
    @InjectRepository(IncidenteEntity)
    private readonly incidenteRepository: Repository<IncidenteEntity>,

    @InjectRepository(InscripcionEntity)
    private readonly inscripcionRepository: Repository<InscripcionEntity>,
  ) {}

  findAll(): Promise<IncidenteEntity[]> {
    return this.incidenteRepository.find({
      relations: {
        inscripcion: true,
      },
      order: {
        gravedad: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<IncidenteEntity> {
    const incidente = await this.incidenteRepository.findOne({
      where: { id },
      relations: {
        inscripcion: true,
      },
    });

    if (!incidente) {
      throw new NotFoundException(
        `No se encontró el incidente con id ${id}`,
      );
    }

    return incidente;
  }

  async create(
    createIncidenteDto: CreateIncidenteDto,
  ): Promise<IncidenteEntity> {
    const inscripcion = await this.getInscripcion(
      createIncidenteDto.inscripcionId,
    );

    const incidente = this.incidenteRepository.create({
      inscripcion,
      tipo: createIncidenteDto.tipo,
      descripcion: createIncidenteDto.descripcion,
      gravedad: createIncidenteDto.gravedad ?? 1,
      resuelto: createIncidenteDto.resuelto ?? false,
    });

    return this.incidenteRepository.save(incidente);
  }

  async update(
    id: string,
    updateIncidenteDto: UpdateIncidenteDto,
  ): Promise<IncidenteEntity> {
    const incidente = await this.findOne(id);
    const { inscripcionId, ...datos } = updateIncidenteDto;

    Object.assign(incidente, datos);

    if (inscripcionId) {
      incidente.inscripcion = await this.getInscripcion(inscripcionId);
    }

    return this.incidenteRepository.save(incidente);
  }

  async remove(id: string): Promise<void> {
    const incidente = await this.findOne(id);
    await this.incidenteRepository.remove(incidente);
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
