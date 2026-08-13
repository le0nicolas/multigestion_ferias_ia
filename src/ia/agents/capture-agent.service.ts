import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  In,
  LessThan,
  Repository,
} from 'typeorm';

import { AsignacionPuestoEntity } from '../../asignaciones-puesto/entities/asignacion-puesto.entity';
import { AsistenciaEntity } from '../../asistencias/entities/asistencia.entity';
import { FeriaEntity } from '../../ferias/entities/feria.entity';
import { IncidenteEntity } from '../../incidentes/entities/incidente.entity';
import { InscripcionEntity } from '../../inscripciones/entities/inscripcion.entity';
import { PuestoEntity } from '../../puestos/entities/puesto.entity';
import { RecomendacionIaEstado } from '../enums/recomendacion-ia-estado.enum';
import { RecomendacionIaEntity } from '../entities/recomendacion-ia.entity';
import { FeriaIaContext } from '../types/ia.types';

@Injectable()
export class CaptureAgentService {
  constructor(
    @InjectRepository(FeriaEntity)
    private readonly feriaRepository: Repository<FeriaEntity>,

    @InjectRepository(PuestoEntity)
    private readonly puestoRepository: Repository<PuestoEntity>,

    @InjectRepository(InscripcionEntity)
    private readonly inscripcionRepository: Repository<InscripcionEntity>,

    @InjectRepository(AsignacionPuestoEntity)
    private readonly asignacionRepository: Repository<AsignacionPuestoEntity>,

    @InjectRepository(AsistenciaEntity)
    private readonly asistenciaRepository: Repository<AsistenciaEntity>,

    @InjectRepository(IncidenteEntity)
    private readonly incidenteRepository: Repository<IncidenteEntity>,

    @InjectRepository(RecomendacionIaEntity)
    private readonly recomendacionRepository: Repository<RecomendacionIaEntity>,
  ) {}

  async execute(feriaId: string): Promise<FeriaIaContext> {
    const feria = await this.feriaRepository.findOneBy({
      id: feriaId,
    });

    if (!feria) {
      throw new NotFoundException(
        `No se encontró la feria con id ${feriaId}`,
      );
    }

    const [puestos, inscripciones, historicoFerias] =
      await Promise.all([
        this.puestoRepository.find({
          where: {
            feria: {
              id: feriaId,
            },
          },
          order: {
            sector: 'ASC',
            codigo: 'ASC',
          },
        }),
        this.inscripcionRepository.find({
          where: {
            feria: {
              id: feriaId,
            },
          },
          relations: {
            feriante: true,
          },
        }),
        this.feriaRepository.find({
          where: {
            fecha: LessThan(feria.fecha),
          },
          order: {
            fecha: 'DESC',
          },
          take: 5,
        }),
      ]);

    const inscripcionIds = inscripciones.map(
      (inscripcion) => inscripcion.id,
    );

    const [asignaciones, asistencias, incidentes] =
      inscripcionIds.length > 0
        ? await Promise.all([
            this.asignacionRepository.find({
              where: {
                inscripcion: {
                  id: In(inscripcionIds),
                },
              },
              relations: {
                inscripcion: true,
                puesto: true,
              },
            }),
            this.asistenciaRepository.find({
              where: {
                inscripcion: {
                  id: In(inscripcionIds),
                },
              },
              relations: {
                inscripcion: true,
              },
            }),
            this.incidenteRepository.find({
              where: {
                inscripcion: {
                  id: In(inscripcionIds),
                },
              },
              relations: {
                inscripcion: true,
              },
            }),
          ])
        : [[], [], []];

    const asignacionPorInscripcion = new Map(
      asignaciones.map((asignacion) => [
        asignacion.inscripcion.id,
        asignacion,
      ]),
    );

    const asistenciaPorInscripcion = new Map(
      asistencias.map((asistencia) => [
        asistencia.inscripcion.id,
        asistencia,
      ]),
    );

    const incidentesPorInscripcion = new Map<
      string,
      IncidenteEntity[]
    >();

    for (const incidente of incidentes) {
      const lista =
        incidentesPorInscripcion.get(
          incidente.inscripcion.id,
        ) ?? [];

      lista.push(incidente);

      incidentesPorInscripcion.set(
        incidente.inscripcion.id,
        lista,
      );
    }

    const historicoFeriantes =
      await this.buildHistoricoFeriantes(
        feria,
        inscripciones,
      );

    const memoriaRecomendaciones =
      await this.recomendacionRepository
        .createQueryBuilder('recomendacion')
        .leftJoinAndSelect(
          'recomendacion.ejecucion',
          'ejecucion',
        )
        .leftJoinAndSelect(
          'ejecucion.feria',
          'feria_memoria',
        )
        .where(
          'recomendacion.estado IN (:...estados)',
          {
            estados: [
              RecomendacionIaEstado.ACEPTADA,
              RecomendacionIaEstado.MODIFICADA,
              RecomendacionIaEstado.RECHAZADA,
            ],
          },
        )
        .orderBy('ejecucion.fecha', 'DESC')
        .take(20)
        .getMany();

    return {
      feria: {
        id: feria.id,
        nombre: feria.nombre,
        fecha: feria.fecha,
        lugar: feria.lugar,
        estado: feria.estado,
        temperatura: feria.temperatura,
        probabilidadLluvia:
          feria.probabilidadLluvia,
        visitantesEstimados:
          feria.visitantesEstimados,
        visitantesReales: feria.visitantesReales,
        ocupacionEstimada: feria.ocupacionEstimada,
        ocupacionReal: feria.ocupacionReal,
      },
      puestos: puestos.map((puesto) => ({
        id: puesto.id,
        codigo: puesto.codigo,
        sector: puesto.sector,
        ancho: puesto.ancho,
        profundidad: puesto.profundidad,
        accesible: puesto.accesible,
        habilitado: puesto.habilitado,
      })),
      inscripciones: inscripciones.map(
        (inscripcion) => {
          const asignacion =
            asignacionPorInscripcion.get(
              inscripcion.id,
            );

          const asistencia =
            asistenciaPorInscripcion.get(
              inscripcion.id,
            );

          return {
            id: inscripcion.id,
            estado: inscripcion.estado,
            fechaInscripcion:
              inscripcion.fechaInscripcion,
            feriante: {
              id: inscripcion.feriante.id,
              nombre: inscripcion.feriante.nombre,
              apellido:
                inscripcion.feriante.apellido,
              rubro: inscripcion.feriante.rubro,
              productos:
                inscripcion.feriante.productos,
              ubicacionPreferida:
                inscripcion.feriante
                  .ubicacionPreferida,
              necesidadesEspeciales:
                inscripcion.feriante
                  .necesidadesEspeciales,
            },
            asignacion: asignacion
              ? {
                  id: asignacion.id,
                  origen: asignacion.origen,
                  estado: asignacion.estado,
                  puesto: {
                    id: asignacion.puesto.id,
                    codigo:
                      asignacion.puesto.codigo,
                    sector:
                      asignacion.puesto.sector,
                    accesible:
                      asignacion.puesto.accesible,
                  },
                }
              : null,
            asistencia: asistencia
              ? {
                  estado: asistencia.estado,
                  horaLlegada:
                    asistencia.horaLlegada,
                }
              : null,
            incidentes: (
              incidentesPorInscripcion.get(
                inscripcion.id,
              ) ?? []
            ).map((incidente) => ({
              tipo: incidente.tipo,
              descripcion:
                incidente.descripcion,
              gravedad: incidente.gravedad,
              resuelto: incidente.resuelto,
            })),
          };
        },
      ),
      historicoFerias: historicoFerias.map(
        (historica) => ({
          id: historica.id,
          nombre: historica.nombre,
          fecha: historica.fecha,
          lugar: historica.lugar,
          temperatura: historica.temperatura,
          probabilidadLluvia:
            historica.probabilidadLluvia,
          visitantesReales:
            historica.visitantesReales,
          ocupacionReal:
            historica.ocupacionReal,
        }),
      ),
      historicoFeriantes,
      memoriaRecomendaciones:
        memoriaRecomendaciones.map(
          (recomendacion) => ({
            tipo: recomendacion.tipo,
            recomendacion:
              recomendacion.recomendacion,
            justificacion:
              recomendacion.justificacion,
            confianza: recomendacion.confianza,
            estado: recomendacion.estado,
            comentarioDecision:
              recomendacion.comentarioDecision,
            resultadoObtenido:
              recomendacion.resultadoObtenido,
            efectiva: recomendacion.efectiva,
            feria:
              recomendacion.ejecucion.feria.nombre,
            fecha:
              recomendacion.ejecucion.fecha,
          }),
        ),
    };
  }

  private async buildHistoricoFeriantes(
    feriaActual: FeriaEntity,
    inscripcionesActuales: InscripcionEntity[],
  ): Promise<FeriaIaContext['historicoFeriantes']> {
    const ferianteIds = Array.from(
      new Set(
        inscripcionesActuales.map(
          (inscripcion) =>
            inscripcion.feriante.id,
        ),
      ),
    );

    if (ferianteIds.length === 0) {
      return [];
    }

    const inscripcionesHistoricas =
      await this.inscripcionRepository.find({
        where: {
          feriante: {
            id: In(ferianteIds),
          },
          feria: {
            fecha: LessThan(feriaActual.fecha),
          },
        },
        relations: {
          feriante: true,
          feria: true,
        },
        order: {
          fechaInscripcion: 'DESC',
        },
        take: 200,
      });

    const ids = inscripcionesHistoricas.map(
      (inscripcion) => inscripcion.id,
    );

    const [asistencias, incidentes] =
      ids.length > 0
        ? await Promise.all([
            this.asistenciaRepository.find({
              where: {
                inscripcion: {
                  id: In(ids),
                },
              },
              relations: {
                inscripcion: true,
              },
            }),
            this.incidenteRepository.find({
              where: {
                inscripcion: {
                  id: In(ids),
                },
              },
              relations: {
                inscripcion: true,
              },
            }),
          ])
        : [[], []];

    const asistenciaPorInscripcion = new Map(
      asistencias.map((asistencia) => [
        asistencia.inscripcion.id,
        asistencia,
      ]),
    );

    const cantidadIncidentes = new Map<
      string,
      number
    >();

    for (const incidente of incidentes) {
      const id = incidente.inscripcion.id;

      cantidadIncidentes.set(
        id,
        (cantidadIncidentes.get(id) ?? 0) + 1,
      );
    }

    const resumen = new Map<
      string,
      FeriaIaContext['historicoFeriantes'][number]
    >();

    for (const inscripcion of inscripcionesHistoricas) {
      const feriante = inscripcion.feriante;
      const asistencia =
        asistenciaPorInscripcion.get(
          inscripcion.id,
        );

      const actual =
        resumen.get(feriante.id) ?? {
          ferianteId: feriante.id,
          nombre: feriante.nombre,
          apellido: feriante.apellido,
          participaciones: 0,
          presentes: 0,
          ausentes: 0,
          cancelaciones: 0,
          incidentes: 0,
        };

      actual.participaciones += 1;

      if (asistencia?.estado === 'PRESENTE') {
        actual.presentes += 1;
      }

      if (asistencia?.estado === 'AUSENTE') {
        actual.ausentes += 1;
      }

      if (
        asistencia?.estado === 'CANCELO' ||
        inscripcion.estado === 'CANCELADA'
      ) {
        actual.cancelaciones += 1;
      }

      actual.incidentes +=
        cantidadIncidentes.get(
          inscripcion.id,
        ) ?? 0;

      resumen.set(feriante.id, actual);
    }

    return Array.from(resumen.values());
  }
}
