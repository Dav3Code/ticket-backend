import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { StationCode } from '../../station-codes/entities/station-code.entity';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ticket_no: string;

  @Column()
  status: string;

  @Column()
  priority: string;

  @ManyToOne(() => StationCode, (station) => station.tickets)
  @JoinColumn({ name: 'station_code_id' })
  stationCode: StationCode;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  pre_completed_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  office_clear_at: Date;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  geom: {
    type: string;
    coordinates: number[];
  };
}