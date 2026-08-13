import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeriasModule } from './ferias/ferias.module';
import { PuestosModule } from './puestos/puestos.module';
import { InscripcionesModule } from './inscripciones/inscripciones.module';
import { AsignacionesPuestoModule } from './asignaciones-puesto/asignaciones-puesto.module';
import { AsistenciasModule } from './asistencias/asistencias.module';
import { IncidentesModule } from './incidentes/incidentes.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FeriantesModule } from './feriantes/feriantes.module';
import { AuthModule } from './auth/auth.module';
import { IaModule } from './ia/ia.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        type: 'postgres',

        url: configService.get<string>('DATABASE_URL'),

        ssl: {
          rejectUnauthorized: false,
        },

        autoLoadEntities: true,

        synchronize: false,
      }),
    }),
    AuthModule,
    FeriasModule,
    PuestosModule,
    InscripcionesModule,
    AsignacionesPuestoModule,
    AsistenciasModule,
    IncidentesModule,
    FeriantesModule,
    IaModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}