import { Test, TestingModule } from '@nestjs/testing';
import { FileDraftController } from './file_draft.controller';
import { FileDraftService } from './file_draft.service';

describe('FileDraftController', () => {
  let controller: FileDraftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileDraftController],
      providers: [FileDraftService],
    }).compile();

    controller = module.get<FileDraftController>(FileDraftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
