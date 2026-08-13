import { RecomendacionIaTipo } from '../enums/recomendacion-ia-tipo.enum';

export interface FeriaIaContext {
  feria: {
    id: string;
    nombre: string;
    fecha: string;
    lugar: string;
    estado: string;
    temperatura: number | null;
    probabilidadLluvia: number | null;
    visitantesEstimados: number | null;
    visitantesReales: number | null;
    ocupacionEstimada: number | null;
    ocupacionReal: number | null;
  };
  puestos: Array<{
    id: string;
    codigo: string;
    sector: string;
    ancho: number;
    profundidad: number;
    accesible: boolean;
    habilitado: boolean;
  }>;
  inscripciones: Array<{
    id: string;
    estado: string;
    fechaInscripcion: Date;
    feriante: {
      id: string;
      nombre: string;
      apellido: string;
      rubro: string;
      productos: string | null;
      ubicacionPreferida: string | null;
      necesidadesEspeciales: string | null;
    };
    asignacion: {
      id: string;
      origen: string;
      estado: string;
      puesto: {
        id: string;
        codigo: string;
        sector: string;
        accesible: boolean;
      };
    } | null;
    asistencia: {
      estado: string;
      horaLlegada: Date | null;
    } | null;
    incidentes: Array<{
      tipo: string;
      descripcion: string;
      gravedad: number;
      resuelto: boolean;
    }>;
  }>;
  historicoFerias: Array<{
    id: string;
    nombre: string;
    fecha: string;
    lugar: string;
    temperatura: number | null;
    probabilidadLluvia: number | null;
    visitantesReales: number | null;
    ocupacionReal: number | null;
  }>;
  historicoFeriantes: Array<{
    ferianteId: string;
    nombre: string;
    apellido: string;
    participaciones: number;
    presentes: number;
    ausentes: number;
    cancelaciones: number;
    incidentes: number;
  }>;
  memoriaRecomendaciones: Array<{
    tipo: string;
    recomendacion: string;
    justificacion: string;
    confianza: number | null;
    estado: string;
    comentarioDecision: string | null;
    resultadoObtenido: string | null;
    efectiva: boolean | null;
    feria: string;
    fecha: Date;
  }>;
}

export interface AnalyzerResult {
  resumenGeneral: string;
  riesgos: Array<{
    tipo: string;
    descripcion: string;
    evidencia: string[];
    severidad: number;
  }>;
  patrones: Array<{
    descripcion: string;
    evidencia: string[];
  }>;
  estimacionVisitantes: {
    disponible: boolean;
    valor: number;
    fundamento: string;
    confianza: number;
  };
}

export interface PlannedRecommendation {
  tipo: RecomendacionIaTipo;
  recomendacion: string;
  justificacion: string;
  confianza: number;
}

export interface PlannerResult {
  recomendaciones: PlannedRecommendation[];
}

export interface EvaluatorResult {
  evaluaciones: Array<{
    indice: number;
    valida: boolean;
    motivo: string;
    confianzaAjustada: number;
  }>;
}

export interface AgentLog {
  agente: string;
  inicio: string;
  fin: string;
  duracionMs: number;
  estado: 'OK' | 'ERROR';
  resumen: string;
}
