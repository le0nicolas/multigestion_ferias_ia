import { Test, TestingModule } from '@nestjs/testing';
import { FeriantesController } from './feriantes.controller';

describe('FeriantesController', () => {
  let controller: FeriantesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FeriantesController],
    }).compile();

    controller = module.get<FeriantesController>(FeriantesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
