import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { TicketsModule } from './tickets/tickets.module';
import { StationCodesModule } from './station-codes/station-codes.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ServiceAreasModule } from './service-areas/service-areas.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),

    TicketsModule,
    // Service Areas added here
    ServiceAreasModule,
    StationCodesModule,

    ServiceAreasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}