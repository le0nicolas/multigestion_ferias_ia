import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { FerianteEntity } from './entities/feriante.entity';
import { CreateFerianteDto } from './dto/create-feriante.dto';
import { UpdateFerianteDto } from './dto/update-feriante.dto';

@Injectable()
export class FeriantesService {

  constructor(
    @InjectRepository(FerianteEntity)
    private readonly ferianteRepository: Repository<FerianteEntity>,
  ) {}

  /**
   * Obtiene todos los feriantes.
   */
  findAll(): Promise<FerianteEntity[]> {
    return this.ferianteRepository.find({
      order: {
        apellido: 'ASC',
        nombre: 'ASC',
      },
    });
  }

  /**
   * Obtiene un feriante por id.
   */
  async findOne(id: string): Promise<FerianteEntity> {

    const feriante = await this.ferianteRepository.findOneBy({
      id,
    });

    if (!feriante) {
      throw new NotFoundException(
        `No se encontró el feriante con id ${id}`,
      );
    }

    return feriante;
  }

  /**
   * Crea un nuevo feriante.
   */
  async create(
    createFerianteDto: CreateFerianteDto,
  ): Promise<FerianteEntity> {

    const feriante = this.ferianteRepository.create({
      nombre: createFerianteDto.nombre,
      apellido: createFerianteDto.apellido,
      rubro: createFerianteDto.rubro,

      productos:
        createFerianteDto.productos ?? null,

      ubicacionPreferida:
        createFerianteDto.ubicacionPreferida ?? null,

      necesidadesEspeciales:
        createFerianteDto.necesidadesEspeciales ?? null,
    });

    return this.ferianteRepository.save(feriante);
  }

  /**
   * Modifica un feriante.
   */
  async update(
    id: string,
    updateFerianteDto: UpdateFerianteDto,
  ): Promise<FerianteEntity> {

    const feriante = await this.findOne(id);

    Object.assign(
      feriante,
      updateFerianteDto,
    );

    return this.ferianteRepository.save(feriante);
  }

  /**
   * Elimina un feriante.
   */
  async remove(id: string): Promise<void> {

    const feriante = await this.findOne(id);

    await this.ferianteRepository.remove(feriante);
  }
}