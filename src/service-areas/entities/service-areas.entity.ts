import { Entity, PrimaryGeneratedColumn, Column, ManyToOne,JoinColumn } from 'typeorm';
import { StationCode } from '../../station-codes/entities/station-code.entity';

@Entity('service_areas')
export class ServiceAreas {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  //updated changes
  @ManyToOne(() => StationCode, (station) => station.serviceAreas)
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