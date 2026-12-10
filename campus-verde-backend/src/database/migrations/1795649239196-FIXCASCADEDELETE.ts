import { MigrationInterface, QueryRunner } from "typeorm";

export class FIXCASCADEDELETE1795649239196 implements MigrationInterface {
    name = 'FIXCASCADEDELETE1795649239196'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0"`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0" FOREIGN KEY ("mission_id") REFERENCES "missions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0"`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0" FOREIGN KEY ("mission_id") REFERENCES "missions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

}
