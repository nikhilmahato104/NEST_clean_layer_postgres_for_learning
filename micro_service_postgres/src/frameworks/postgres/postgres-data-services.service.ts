import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { IDataServices, IGenericRepository } from "../../core/abstracts";
import { Student } from "../../core/entities";
import { Student as StudentModel } from "./model/student";
import { PostgresGenericRepository } from "./postgres-generic-repository";

/**
 * FRAMEWORKS LAYER: PostgreSQL implementation of IDataServices.
 * Adding an entity = one model file + one property here + one forFeature entry.
 */
@Injectable()
export class PostgresDataServices
  implements IDataServices, OnApplicationBootstrap
{
  private readonly logger = new Logger("PostgreSQL");
  students: IGenericRepository<Student>;

  constructor(
    private readonly dataSource: DataSource,
    // Typed with the TypeORM model (the table), not the core entity.
    @InjectRepository(StudentModel)
    private StudentRepository: Repository<StudentModel>,
  ) {}

  onApplicationBootstrap() {
    // TypeOrmModule has already connected by now (startup fails if it can't).
    if (this.dataSource.isInitialized) {
      // Log host/db only, never the full URL (it contains the password).
      const url = (this.dataSource.options as { url?: string }).url;
      const where = url ? new URL(url).host : "unknown host";
      this.logger.log(
        `Database connected: ${this.dataSource.driver.database ?? "?"} @ ${where}`,
      );
    }

    // The model has every field of the core Student entity, so a repository of
    // models satisfies the IGenericRepository<Student> contract.
    this.students = new PostgresGenericRepository<StudentModel>(
      this.StudentRepository,
    );
  }
}
