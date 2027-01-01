import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { AcademicLevel } from '../../schemas/study-session.schema';

export class QuerySessionsDto {
    @ApiPropertyOptional({ example: 'Mathematics' })
    @IsOptional()
    @IsString()
    subject?: string;

    @ApiPropertyOptional({ enum: AcademicLevel })
    @IsOptional()
    @IsEnum(AcademicLevel)
    level?: AcademicLevel;

    @ApiPropertyOptional({ default: 1, minimum: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 50 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(50)
    limit?: number = 10;
}
