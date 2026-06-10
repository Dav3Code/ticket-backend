import { Test, TestingModule } from '@nestjs/testing';
import { StationCodesService } from './station-codes.service';

describe('StationCodesService', () => {
  let service: StationCodesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StationCodesService],
    }).compile();

    service = module.get<StationCodesService>(StationCodesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
