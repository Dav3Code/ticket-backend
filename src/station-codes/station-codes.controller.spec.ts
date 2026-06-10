import { Test, TestingModule } from '@nestjs/testing';
import { StationCodesController } from './station-codes.controller';

describe('StationCodesController', () => {
  let controller: StationCodesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StationCodesController],
    }).compile();

    controller = module.get<StationCodesController>(StationCodesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
