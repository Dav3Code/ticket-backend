import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceAreas} from './entities/service-areas.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceAreas])],
})
export class ServiceAreasModule {}
