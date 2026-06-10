import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StationCode } from './entities/station-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StationCode])],
})
export class StationCodesModule {}