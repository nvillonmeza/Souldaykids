import { Module } from '@nestjs/common';
import { CloudDriveController } from './controllers/cloud-drive.controller';
import { CloudDriveService } from './services/cloud-drive.service';
import { MailboxController } from './controllers/mailbox.controller';
import { MailboxService } from './services/mailbox.service';
import { ProjectsController } from './controllers/projects.controller';
import { ProjectsService } from './services/projects.service';
import { HrController } from './controllers/hr.controller';
import { HrService } from './services/hr.service';
import { TasksController } from './controllers/tasks.controller';
import { TasksService } from './services/tasks.service';
import { EmailsController } from './controllers/emails.controller';
import { EmailProviderService } from './services/email-provider.service';
import { StaffController } from './staff/controllers/staff.controller';
import { StaffService } from './staff/services/staff.service';
import { DatabaseModule } from '../database/database.module';
import { WebAdminController } from './web-admin.controller';
import { WebAdminService } from './web-admin.service';

@Module({
    imports: [DatabaseModule],
    controllers: [
        CloudDriveController, 
        MailboxController, 
        ProjectsController, 
        HrController, 
        TasksController,
        EmailsController,
        StaffController,
        WebAdminController
    ],
    providers: [
        CloudDriveService, 
        MailboxService, 
        ProjectsService, 
        HrService, 
        TasksService,
        EmailProviderService,
        StaffService,
        WebAdminService
    ],
    exports: [
        CloudDriveService, 
        MailboxService, 
        ProjectsService, 
        HrService, 
        TasksService,
        EmailProviderService,
        StaffService,
        WebAdminService
    ],
})
export class IntranetModule { }
