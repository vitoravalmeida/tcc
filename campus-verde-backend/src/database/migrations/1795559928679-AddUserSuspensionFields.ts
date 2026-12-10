import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserSuspensionFields1795559928679 implements MigrationInterface {
    name = 'AddUserSuspensionFields1795559928679'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "suspended_until" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "users" ADD "suspension_reason" text`);
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "end_date" SET DEFAULT ('now'::text)::date`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaigns" ALTER COLUMN "end_date" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "suspension_reason"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "suspended_until"`);
    }

}
