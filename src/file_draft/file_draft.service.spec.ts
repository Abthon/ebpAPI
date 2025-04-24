import { Test, TestingModule } from '@nestjs/testing';
import { FileDraftService } from './file_draft.service';

describe('FileDraftService', () => {
  let service: FileDraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FileDraftService],
    }).compile();

    service = module.get<FileDraftService>(FileDraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
