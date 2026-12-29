import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../schemas/user.schema';

export class RegisterDto {
    @ApiProperty({ example: 'Amina Hassan' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'amina@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Secret123!', minLength: 6 })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiPropertyOptional({ enum: UserRole, default: UserRole.LEARNER })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional({ example: ['Calculus', 'Data Structures'] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    subjects?: string[];
}
