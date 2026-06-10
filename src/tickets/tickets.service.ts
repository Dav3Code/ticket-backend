import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { SearchTicketsDto } from './dto/search-tickets.dto';
import { parseBbox } from '../tickets/utils/bbox.util';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepo: Repository<Ticket>,
  ) {}

  async search(query: SearchTicketsDto) {
    const { minLng, minLat, maxLng, maxLat } = parseBbox(query.bbox);

    // ✅ Pagination (NEW)
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const offset = (page - 1) * limit;

    const qb = this.ticketRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.stationCode', 'sc')
      .where(
        `ST_Within(
          t.geom,
          ST_MakeEnvelope(:minLng, :minLat, :maxLng, :maxLat, 4326)
        )`,
        { minLng, minLat, maxLng, maxLat },
      );

    // filters
    if (query.status) {
      qb.andWhere('t.status = :status', { status: query.status });
    }

    if (query.stationCode) {
      qb.andWhere('sc.code ILIKE :stationCode', {
        stationCode: `%${query.stationCode}%`, // improved for partial match
      });
    }

    if (query.utilityType) {
      qb.andWhere('sc.utility_type = :utilityType', {
        utilityType: query.utilityType,
      });
    }

    // ✅ pagination applied
    qb.skip(offset).take(limit);

    // ✅ get data + total count
    const [tickets, total] = await qb.getManyAndCount();

    // format response
    const result = tickets.map((t) => ({
      ticketNo: t.ticket_no,
      status: t.status,
      priority: t.priority,
      stationCode: t.stationCode?.code,
      utilityType: t.stationCode?.utility_type,
      longitude: (t.geom as any).coordinates?.[0],
      latitude: (t.geom as any).coordinates?.[1],
    }));

    // status breakdown (based on current page OR all data? here: current page)
    const byStatus = result.reduce((acc, t) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      summary: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        byStatus,
      },
      data: result,
    };
  }
}