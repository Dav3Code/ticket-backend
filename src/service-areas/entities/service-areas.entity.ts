import { Entity, PrimaryGeneratedColumn, Column, ManyToOne,JoinColumn } from 'typeorm';
import { StationCode } from '../../station-codes/entities/station-code.entity';

@Entity('station_codes')
export class ServiceAreas {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

    @ManyToOne(() => StationCode, (station) => station.tickets)
    @JoinColumn({ name: 'station_code_id' })
    stationCode: StationCode;

  @Column({
    type: 'geometry',
    // polygon feature type
    spatialFeatureType: 'Polygon',
    srid: 4326,
  })
  geom: {
    type: string;
    coordinates: number[];
  };


}