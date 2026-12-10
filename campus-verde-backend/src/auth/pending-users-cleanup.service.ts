import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';

import { UserStatus } from '../users/enums/user-status.enum';
import { VerifyCodeType } from './enums/verify-code-type.enum';

@Injectable()
export class PendingUsersCleanupService {
    private readonly logger = new Logger(
        PendingUsersCleanupService.name,
    );

    constructor(
        private readonly dataSource: DataSource,
    ) {}

    @Cron(CronExpression.EVERY_MINUTE, {
        waitForCompletion: true,
    })
    async removeExpiredPendingUsers(): Promise<void> {
        const candidates: { id: string }[] =
            await this.dataSource.query(
                `
                SELECT u.id
                FROM users u
                WHERE u.status = $1
                  AND COALESCE(
                      (
                          SELECT MAX(vc.expires_at)
                          FROM verify_codes vc
                          WHERE vc.user_id = u.id
                            AND vc.type = $2
                      ),
                      u.created_at + INTERVAL '15 minutes'
                  ) <= NOW()
                `,
                [
                    UserStatus.PENDING,
                    VerifyCodeType.ACTIVATION,
                ],
            );

        let deletedCount = 0;

        for (const candidate of candidates) {
            const deleted = await this.dataSource.transaction(
                'READ COMMITTED',
                async (manager) => {
                    // Bloqueia o usuário antes de verificar a expiração
                    const users: { id: string }[] =
                        await manager.query(
                            `
                            SELECT id
                            FROM users
                            WHERE id = $1
                              AND status = $2
                            FOR UPDATE SKIP LOCKED
                            `,
                            [
                                candidate.id,
                                UserStatus.PENDING,
                            ],
                        );

                    if (users.length === 0) {
                        return false;
                    }

                    // Verifica novamente o prazo após adquirir o bloqueio
                    const result: { expired: boolean }[] =
                        await manager.query(
                            `
                            SELECT (
                                COALESCE(
                                    (
                                        SELECT MAX(vc.expires_at)
                                        FROM verify_codes vc
                                        WHERE vc.user_id = u.id
                                          AND vc.type = $2
                                    ),
                                    u.created_at + INTERVAL '15 minutes'
                                ) <= NOW()
                            ) AS expired
                            FROM users u
                            WHERE u.id = $1
                            `,
                            [
                                candidate.id,
                                VerifyCodeType.ACTIVATION,
                            ],
                        );

                    if (!result[0]?.expired) {
                        return false;
                    }

                    await manager.query(
                        `
                        DELETE FROM users
                        WHERE id = $1
                          AND status = $2
                        `,
                        [
                            candidate.id,
                            UserStatus.PENDING,
                        ],
                    );

                    return true;
                },
            );

            if (deleted) {
                deletedCount++;
            }
        }

        if (deletedCount > 0) {
            this.logger.log(
                `Removed ${deletedCount} expired pending accounts`,
            );
        }
    }
}