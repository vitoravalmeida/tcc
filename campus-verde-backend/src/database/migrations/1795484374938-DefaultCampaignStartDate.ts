import { MigrationInterface, QueryRunner } from "typeorm";

export class DefaultCampaignStartDate1795484374938 implements MigrationInterface {
    name = 'DefaultCampaignStartDate1795484374938'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "end_date" SET DEFAULT ('now'::text)::date`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "end_date" DROP DEFAULT`);
    }

}
