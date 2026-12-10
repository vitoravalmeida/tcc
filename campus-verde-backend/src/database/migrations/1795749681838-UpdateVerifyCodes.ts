import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateVerifyCodes1795749681838
    implements MigrationInterface {

    name = 'UpdateVerifyCodes1795749681838';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "expires_at"
            TYPE TIMESTAMPTZ
            USING "expires_at" AT TIME ZONE 'America/Sao_Paulo'
        `);

        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "used_at"
            TYPE TIMESTAMPTZ
            USING "used_at" AT TIME ZONE 'America/Sao_Paulo'
        `);

        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "created_at"
            TYPE TIMESTAMPTZ
            USING "created_at" AT TIME ZONE 'America/Sao_Paulo'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "expires_at"
            TYPE TIMESTAMP
            USING "expires_at" AT TIME ZONE 'America/Sao_Paulo'
        `);

        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "used_at"
            TYPE TIMESTAMP
            USING "used_at" AT TIME ZONE 'America/Sao_Paulo'
        `);

        await queryRunner.query(`
            ALTER TABLE "verify_codes"
            ALTER COLUMN "created_at"
            TYPE TIMESTAMP
            USING "created_at" AT TIME ZONE 'America/Sao_Paulo'
        `);
    }
}