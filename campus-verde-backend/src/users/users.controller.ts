
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';

import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserMapper } from './mappers/user.mapper';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { createMulterUpload } from '../common/uploads/multer.config';
import { ChangeEmailDto } from './dto/change-email.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('me')
    @ApiOperation({ summary: 'Get user profile', description: 'Returns the authenticated user profile.' })
    @ApiResponse({ status: 200, description: 'User profile retrieved successfully', type: UserResponseDto })
    @ApiResponse({ status: 401, description: 'Unauthorized access' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async getProfile(@Req() request: Request & { user: { id: string } }): Promise<UserResponseDto> {
        const user = await this.usersService.findById(request.user.id);
        return UserMapper.toResponse(user);
    }

    @Patch('me')
    @UseInterceptors(FileInterceptor('avatarUrl', createMulterUpload('avatars')))
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Update user profile', description: 'Updates the authenticated user profile.' })
    @ApiBody({ type: UpdateUserDto })
    @ApiResponse({ status: 200, description: 'User profile updated successfully', type: UserResponseDto })
    @ApiResponse({ status: 400, description: 'Invalid request data' })
    @ApiResponse({ status: 401, description: 'Unauthorized access' })
    @ApiResponse({ status: 404, description: 'User not found' })
    @ApiResponse({ status: 409, description: 'Email or username already in use' })
    async update(@Req() request: Request & { user: { id: string } }, @Body() dto: UpdateUserDto, @UploadedFile() file?: Express.Multer.File,): Promise<UserResponseDto> {
        const user = await this.usersService.update(request.user.id, dto, file);
        return UserMapper.toResponse(user);
    }

    @Patch('me/password')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Change user password', description: 'Changes the authenticated user password.' })
    @ApiBody({ type: ChangePasswordDto })
    @ApiResponse({ status: 204, description: 'Password changed successfully' })
    @ApiResponse({ status: 400, description: 'Invalid password or request data' })
    @ApiResponse({ status: 401, description: 'Unauthorized access' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async changePassword(@Req() request: Request & { user: { id: string } }, @Body() dto: ChangePasswordDto): Promise<void> {
        await this.usersService.changePassword(request.user.id, dto);
    }

    @Patch('me/email')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Change user email', description: 'Changes the authenticated user email.' })
    @ApiBody({ type: ChangeEmailDto })
    @ApiResponse({ status: 204, description: 'Email changed successfully' })
    @ApiResponse({ status: 400, description: 'Invalid email or request data' })
    @ApiResponse({ status: 401, description: 'Unauthorized access' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async changeEmail(@Req() request: Request & { user: { id: string } }, @Body() dto: ChangeEmailDto): Promise<void> {
        await this.usersService.changeEmail(request.user.id, dto);
    }

    @Delete('me')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete user account', description: 'Permanently deletes the authenticated user account.' })
    @ApiResponse({ status: 204, description: 'User account deleted successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized access' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async delete(@Req() request: Request & { user: { id: string } }): Promise<void> {
        await this.usersService.delete(request.user.id);
    }
}
