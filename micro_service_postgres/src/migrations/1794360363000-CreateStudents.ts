import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Baseline: the students table (model: src/frameworks/postgres/model/student.ts).
 *
 * Written by hand with IF NOT EXISTS because this table was first created by the
 * old SQL file (migrations/20261111012603_create_students.sql) on the dev DB.
 * On a new/empty database it creates the table; where it already exists it only
 * gets recorded as applied. New migrations should come from `npm run migration:generate`.
 */
export class CreateStudents1794360363000 implements MigrationInterface {
  name = "CreateStudents1794360363000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "students" (
        "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
        "name"       character varying(100)   NOT NULL,
        "reg_number" integer                  NOT NULL,
        "dob"        TIMESTAMP WITH TIME ZONE NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_students" PRIMARY KEY ("id"),
        CONSTRAINT "uq_students_reg_number" UNIQUE ("reg_number"),
        CONSTRAINT "ck_students_reg_number_8_digits" CHECK ("reg_number" BETWEEN 10000000 AND 99999999)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "students"`);
  }
}
