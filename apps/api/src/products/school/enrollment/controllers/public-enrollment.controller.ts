import { Controller, Post, Body } from '@nestjs/common';
import { StudentService } from '../services/student.service';

@Controller('enrollment')
export class PublicEnrollmentController {
    constructor(private readonly studentService: StudentService) {}

    @Post('public-registration')
    async publicRegistration(@Body() dto: any) {
        return this.studentService.publicRegistration(dto);
    }
}
