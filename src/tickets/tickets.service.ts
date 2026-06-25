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

  // search ticket query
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

  //utility search ticket
 async find(query: SearchTicketsDto) {
  const { minLng, minLat, maxLng, maxLat } = parseBbox(query.bbox);

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const offset = (page - 1) * limit;

  const radiusMeters = 250; // default rule value

  // 1. Base query (bbox filter)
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

  // 2. Optional filters
  if (query.status) {
    qb.andWhere('t.status = :status', { status: query.status });
  }

  if (query.stationCode) {
    qb.andWhere('sc.code ILIKE :stationCode', {
      stationCode: `%${query.stationCode}%`,
    });
  }

  if (query.utilityType) {
    qb.andWhere('sc.utility_type = :utilityType', {
      utilityType: query.utilityType,
    });
  }

  // 3. Pagination
  qb.skip(offset).take(limit);

  const [tickets, total] = await qb.getManyAndCount();

  // 4. Enrich tickets (risk + spatial logic)
  const result = await Promise.all(
    tickets.map(async (t) => {
      // -----------------------------
      // A. SERVICE AREA CHECK (TODO: PostGIS ST_Contains)
      // -----------------------------
      const insideServiceArea = false; // replace with real query later

      // -----------------------------
      // B. NEAREST EMERGENCY TICKET (TODO: PostGIS distance query)
      // -----------------------------
    const nearestEmergency = await this.ticketRepo
      .createQueryBuilder('e')
      .select()
      .where('e.priority = :priority', { priority: 'EMERGENCY' })
      .getOne(); // replace later

      const distanceToNearestEmergencyMeters = null;

      // -----------------------------
      // C. RISK RULES
      // -----------------------------
      let riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';

      // HIGH rules
      if (t.priority === 'EMERGENCY') {
        riskLevel = 'HIGH';
      }

      if (
        distanceToNearestEmergencyMeters !== null &&
        distanceToNearestEmergencyMeters <= radiusMeters
      ) {
        riskLevel = 'HIGH';
      }

      // MEDIUM rules (only if not HIGH)
      if (riskLevel !== 'HIGH') {
        if (!insideServiceArea) {
          riskLevel = 'MEDIUM';
        }

        if (
          t.status === 'PRE_COMPLETED' &&
          t.due_at &&
          new Date(t.due_at) < new Date()
        ) {
          riskLevel = 'MEDIUM';
        }
      }

      return {
        id: t.id,
        ticketNo: t.ticket_no,
        status: t.status,
        priority: t.priority,
        stationCode: t.stationCode?.code,
        utilityType: t.stationCode?.utility_type,
        longitude: (t.geom as any)?.coordinates?.[0],
        latitude: (t.geom as any)?.coordinates?.[1],

        insideServiceArea,
        nearestEmergencyTicketNo: nearestEmergency?.ticket_no?? null,
        distanceToNearestEmergencyMeters,

        riskLevel,
      };
    }),
  );

  // 5. SUMMARY CALCULATIONS
  const byStatus = result.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const byUtilityType = result.reduce((acc, t) => {
    const util = t.utilityType ?? 'UNKNOWN';
    acc[util] = (acc[util] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const highRisk = result.filter((t) => t.riskLevel === 'HIGH').length;
  const mediumRisk = result.filter((t) => t.riskLevel === 'MEDIUM').length;
  const lowRisk = result.filter((t) => t.riskLevel === 'LOW').length;

  const outsideServiceArea = result.filter(
    (t) => !t.insideServiceArea,
  ).length;

  // 6. FINAL RESPONSE
  return {
    tickets: result,

    summary: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),

      highRisk,
      mediumRisk,
      lowRisk,
      outsideServiceArea,

      byStatus,
      byUtilityType,
    },
  };
}

}