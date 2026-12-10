import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1795463522777 implements MigrationInterface {
    name = 'InitialSchema1795463522777'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, "username" character varying(100) NOT NULL, "email" character varying(255) NOT NULL, "password_hash" character varying(255) NOT NULL, "course" text, "role" character varying(20) NOT NULL DEFAULT 'USER', "status" character varying(20) NOT NULL DEFAULT 'PENDING', "avatar_url" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."verify_code_type_enum" AS ENUM('ACTIVATION', 'PASSWORD_RESET')`);
        await queryRunner.query(`CREATE TABLE "verify_codes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "code_hash" character varying(255) NOT NULL, "type" "public"."verify_code_type_enum" NOT NULL, "expires_at" TIMESTAMP NOT NULL, "used_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_321d3f831892a0af045143c4e7b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "campaigns" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_by_id" uuid NOT NULL, "title" character varying(255) NOT NULL, "description" text NOT NULL, "theme" text NOT NULL, "prize_description" text, "photo_file" text NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "start_date" date NOT NULL, "end_date" date NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_831e3fcd4fc45b4e4c3f57a9ee4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "campaigns_participants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "campaign_id" uuid NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'active', "joined_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_d8c8769ce1200f61228f3cf3f60" UNIQUE ("user_id", "campaign_id"), CONSTRAINT "PK_203ab0796e81185d8e996112cd5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "missions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "campaign_id" uuid NOT NULL, "title" character varying(255) NOT NULL, "description" text NOT NULL, "points" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_787aebb1ac5923c9904043c6309" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "submissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "mission_id" uuid NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'Pendente', "points_awarded" integer NOT NULL DEFAULT '0', "reviewed_by" uuid, "review_comment" text, "participant_comment" text, "evidence_url" text NOT NULL, "reviewed_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_10b3be95b8b2fb1e482e07d706b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "verify_codes" ADD CONSTRAINT "FK_8e87013bc22bd8ac015bee9127d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "campaigns" ADD CONSTRAINT "FK_1d2e2277574f500601cd30fd82a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "campaigns_participants" ADD CONSTRAINT "FK_1398d454f6dfaa8ff592dcc647f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "campaigns_participants" ADD CONSTRAINT "FK_8e37b47117c8b61faf533f60a77" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "missions" ADD CONSTRAINT "FK_2e3afb4c32481cae836f3fb4326" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_fca12c4ddd646dea4572c6815a9" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0" FOREIGN KEY ("mission_id") REFERENCES "missions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "submissions" ADD CONSTRAINT "FK_c51be6efaae89e2f64b2d6b878f" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_c51be6efaae89e2f64b2d6b878f"`);
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_b5e59a56b8cab29216b66559fc0"`);
        await queryRunner.query(`ALTER TABLE "submissions" DROP CONSTRAINT "FK_fca12c4ddd646dea4572c6815a9"`);
        await queryRunner.query(`ALTER TABLE "missions" DROP CONSTRAINT "FK_2e3afb4c32481cae836f3fb4326"`);
        await queryRunner.query(`ALTER TABLE "campaigns_participants" DROP CONSTRAINT "FK_8e37b47117c8b61faf533f60a77"`);
        await queryRunner.query(`ALTER TABLE "campaigns_participants" DROP CONSTRAINT "FK_1398d454f6dfaa8ff592dcc647f"`);
        await queryRunner.query(`ALTER TABLE "campaigns" DROP CONSTRAINT "FK_1d2e2277574f500601cd30fd82a"`);
        await queryRunner.query(`ALTER TABLE "verify_codes" DROP CONSTRAINT "FK_8e87013bc22bd8ac015bee9127d"`);
        await queryRunner.query(`DROP TABLE "submissions"`);
        await queryRunner.query(`DROP TABLE "missions"`);
        await queryRunner.query(`DROP TABLE "campaigns_participants"`);
        await queryRunner.query(`DROP TABLE "campaigns"`);
        await queryRunner.query(`DROP TABLE "verify_codes"`);
        await queryRunner.query(`DROP TYPE "public"."verify_code_type_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
