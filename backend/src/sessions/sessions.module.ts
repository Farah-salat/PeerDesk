import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudySession, StudySessionSchema } from '../schemas/study-session.schema';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';

@Module({
    imports: [MongooseModule.forFeature([{ name: StudySession.name, schema: StudySessionSchema }])],
    controllers: [SessionsController],
    providers: [SessionsService],
    exports: [MongooseModule],
})
export class SessionsModule { }
