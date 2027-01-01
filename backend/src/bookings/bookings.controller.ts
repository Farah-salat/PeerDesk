import { Controller, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { BookingStatus } from '../schemas/booking.schema';
import { UserRole } from '../schemas/user.schema';
import { BookingsService } from './bookings.service';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.LEARNER)
@Controller('bookings')
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post('session/:sessionId')
    book(@Param('sessionId', ParseObjectIdPipe) sessionId: Types.ObjectId, @Request() req: any) {
        return this.bookingsService.bookSession(sessionId, req.user.userId);
    }

    @Get('mine')
    findMine(@Request() req: any) {
        return this.bookingsService.findMyBookings(req.user.userId);
    }

    @Patch(':id/complete')
    markCompleted(@Param('id', ParseObjectIdPipe) id: Types.ObjectId, @Request() req: any) {
        return this.bookingsService.updateStatus(id, BookingStatus.COMPLETED, req.user.userId);
    }

    @Patch(':id/cancel')
    cancel(@Param('id', ParseObjectIdPipe) id: Types.ObjectId, @Request() req: any) {
        return this.bookingsService.updateStatus(id, BookingStatus.CANCELLED, req.user.userId);
    }
}
