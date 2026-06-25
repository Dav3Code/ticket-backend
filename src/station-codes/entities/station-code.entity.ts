import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Ticket } from '../../tickets/entities/ticket.entity';
import { ServiceAreas } from 'src/service-areas/entities/service-areas.entity';

@Entity('station_codes')
export class StationCode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  code: string;

  @Column()
  utility_type: string;

  @OneToMany(() => Ticket, (ticket) => ticket.stationCode)
  tickets: Ticket[];

  @OneToMany(() => ServiceAreas, (serviceArea) => serviceArea.stationCode)
  serviceAreas: ServiceAreas[];
}