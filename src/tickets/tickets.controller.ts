import { Controller, Get, Query } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { SearchTicketsDto } from './dto/search-tickets.dto';
import { FindTicketsDto } from './dto/find-tickets.dto';
@Controller('api/tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('search')
  search(@Query() query: SearchTicketsDto) {
    return this.ticketsService.search(query);
  }

  @Get('conflicts')
  find(@Query() query: FindTicketsDto) {
    return this.ticketsService.find(query);
  }
}