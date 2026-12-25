import { Global, Module } from '@nestjs/common';
import { RedisService } from './services/redis.service';
import { TransactionalMailService } from './services/transactional-mail.service';
import { QueueService } from './services/queue.service';
import { MediaStorageService } from './services/media-storage.service';

@Global()
@Module({
  providers: [
    RedisService,
    TransactionalMailService,
    QueueService,
    MediaStorageService,
  ],
  exports: [
    RedisService,
    TransactionalMailService,
    QueueService,
    MediaStorageService,
  ],
})
export class InfrastructureModule {}
