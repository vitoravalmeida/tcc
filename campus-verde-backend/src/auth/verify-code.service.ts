
import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, MoreThan, EntityManager } from 'typeorm';
import { randomInt } from 'crypto';
import * as bcrypt from 'bcrypt';

import { VerifyCode } from './entities/verify-code.entity';
import { VerifyCodeType } from './enums/verify-code-type.enum';

@Injectable()
export class VerifyCodeService {
  constructor(
    @InjectRepository(VerifyCode)
    private readonly verifyCodeRepository: Repository<VerifyCode>,
  ) { }

  async generateCode(userId: string, type: VerifyCodeType, manager?: EntityManager,): Promise<string> {
    const code = randomInt(0, 1000000).toString().padStart(6, '0');

    const codeHash = await bcrypt.hash(code, 12);

    const expiresAt = new Date(
      Date.now() + 2 * 60 * 1000,
    );

    const replaceCode = async (entityManager: EntityManager) => {
      await entityManager.delete(VerifyCode, {
        userId,
        type,
      });

      const verifyCode = entityManager.create(VerifyCode, {
        userId,
        codeHash,
        type,
        expiresAt,
      });

      await entityManager.save(VerifyCode, verifyCode);
    };

    if (manager) {
      await replaceCode(manager);
    } else {
      await this.verifyCodeRepository.manager.transaction(replaceCode);
    }

    return code;
  }

  async verifyCode(userId: string, code: string, type: VerifyCodeType, manager?: EntityManager,): Promise<void> {
    const repository = manager
      ? manager.getRepository(VerifyCode)
      : this.verifyCodeRepository;


    const verification = await repository.findOne({
      where: {
        userId,
        type,
        usedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: {
        createdAt: 'DESC',
      },
    });

    if (!verification) {
      throw new BadRequestException(
        'Verification code expired or not found',
      );
    }

    const isValid = await bcrypt.compare(
      code,
      verification.codeHash,
    );

    if (!isValid) {
      throw new BadRequestException(
        'Invalid verification code',
      );
    }

    verification.usedAt = new Date();

    await repository.save(verification);
  }

  async getActivationExpiration( userId: string, ): Promise<Date | null> {
    const verification = await this.verifyCodeRepository.findOne({
        where: {
            userId,
            type: VerifyCodeType.ACTIVATION,
            usedAt: IsNull(),
        },
        order: {
            createdAt: 'DESC',
        },
    });

    return verification?.expiresAt ?? null;
}
}
