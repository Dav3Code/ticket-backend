import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      message: 'Backend running',
    };
  }
  // @Get('ticket/conflict')
  // ticket() {
  //   return {
  //     status: 'ok',
  //     message: 'Running ticket conflict',
  //   };
  // }
}