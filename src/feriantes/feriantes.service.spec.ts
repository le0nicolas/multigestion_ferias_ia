import { Test, TestingModule } from '@nestjs/testing';
import { FeriantesService } from './feriantes.service';

describe('FeriantesService', () => {
  let service: FeriantesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FeriantesService],
    }).compile();

    service = module.get<FeriantesService>(FeriantesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
