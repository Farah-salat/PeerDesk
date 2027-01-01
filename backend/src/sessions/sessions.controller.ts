import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { UserRole } from '../schemas/user.schema';
import { CreateSessionDto } from './dto/create-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { SessionsService } from './sessions.service';

@ApiTags('Sessions')
@Controller('sessions')
export class SessionsController {
    constructor(private readonly sessionsService: SessionsService) { }

    @Get()
    findAll(@Query() query: QuerySessionsDto) {
        return this.sessionsService.findAll(query);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.TUTOR)
    @Get('mine')
    findMine(@Request() req: any) {
        return this.sessionsService.findByTutor(req.user.userId);
    }

    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
        return this.sessionsService.findOne(id);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.TUTOR)
    @Post()
    create(@Body() dto: CreateSessionDto, @Request() req: any) {
        return this.sessionsService.create(dto, req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.TUTOR)
    @Patch(':id')
    update(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Body() dto: UpdateSessionDto,
        @Request() req: any,
    ) {
        return this.sessionsService.update(id, dto, req.user.userId);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.TUTOR)
    @Delete(':id')
    remove(@Param('id', ParseObjectIdPipe) id: Types.ObjectId, @Request() req: any) {
        return this.sessionsService.remove(id, req.user.userId);
    }
}
