import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateCampaignStatus1795482832056 implements MigrationInterface {
    name = 'UpdateCampaignStatus1795482832056'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
    }

}
