import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import {
  CreateStudentDto,
  PaginationQueryDto,
  UpdateStudentDto,
} from "../core/dtos";
import { StudentUseCases } from "../use-cases/student/student.use-case";
import { HttpResponse } from "./common/http-response";

/**
 * CONTROLLER LAYER: HTTP in, HTTP out. No business logic.
 * Every handler does three things: receive a validated DTO, call ONE use-case
 * method, wrap the result.
 *
 * Swagger docs sit right above each handler. The request body and query
 * fields come from the DTO's @ApiProperty decorators automatically.
 * The shared response envelope is described once in main.ts.
 */
@ApiTags("Students")
@Controller("api/students")
export class StudentController {
  constructor(private readonly studentUseCases: StudentUseCases) {}

  @Post()
  @ApiOperation({
    summary: "Create a student",
    description: "dob is sent as DD-MM-YYYY and returned as ISO UTC.",
  })
  @ApiResponse({ status: 201, description: "Student created" })
  @ApiResponse({ status: 400, description: "Validation failed" })
  @ApiResponse({ status: 409, description: "reg_number already in use" })
  async create(@Body() dto: CreateStudentDto) {
    const student = await this.studentUseCases.createStudent(dto);
    return HttpResponse.ok(student, "Student created successfully");
  }

  @Get()
  @ApiOperation({
    summary: "List students",
    description: "Newest first. page starts at 1; limit max 100.",
  })
  @ApiResponse({ status: 200, description: "One page of students + meta" })
  @ApiResponse({ status: 400, description: "page or limit out of range" })
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.studentUseCases.getStudents(query);
    return HttpResponse.paginated(result, "Students fetched successfully");
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one student" })
  @ApiParam({ name: "id", description: "Student _id (UUID)" })
  @ApiResponse({ status: 200, description: "The student" })
  @ApiResponse({ status: 404, description: "Student not found" })
  async findOne(@Param("id") id: string) {
    const student = await this.studentUseCases.getStudentById(id);
    return HttpResponse.ok(student, "Student fetched successfully");
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update a student",
    description: "Send only the fields to change; the rest stay the same.",
  })
  @ApiParam({ name: "id", description: "Student _id (UUID)" })
  @ApiResponse({ status: 200, description: "Student updated" })
  @ApiResponse({ status: 400, description: "Validation failed" })
  @ApiResponse({ status: 404, description: "Student not found" })
  @ApiResponse({ status: 409, description: "reg_number already in use" })
  async update(@Param("id") id: string, @Body() dto: UpdateStudentDto) {
    const student = await this.studentUseCases.updateStudent(id, dto);
    return HttpResponse.ok(student, "Student updated successfully");
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a student (permanent)" })
  @ApiParam({ name: "id", description: "Student _id (UUID)" })
  @ApiResponse({ status: 200, description: "Student deleted, data is null" })
  @ApiResponse({ status: 404, description: "Student not found" })
  async remove(@Param("id") id: string) {
    await this.studentUseCases.deleteStudent(id);
    return HttpResponse.ok(null, "Student deleted successfully");
  }
}
