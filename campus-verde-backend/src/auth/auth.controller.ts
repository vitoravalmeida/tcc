
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards, Res, ParseUUIDPipe, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { RegisterResponseDto } from './dto/register-response.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ResendActivationCodeDto } from './dto/resend-activvation-code.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user', description: 'Creates a user with PENDING status and generates an activation code.' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered successfully', type: RegisterResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid registration data' })
  @ApiResponse({ status: 409, description: 'Email or username already in use' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user', description: 'Validates credentials and returns a JWT access token.' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Authentication successful', type: LoginResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 401, description: 'Invalid credentials or inactive account' })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response,) {
    const result = await this.authService.login(dto);

    res.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return result;
  }


  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Log out user' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify user email', description: 'Validates the activation code and activates the account.' })
  @ApiBody({ type: VerifyEmailDto })
  @ApiResponse({ status: 200, description: 'Account activated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid, expired or already used verification code' })
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated user', description: 'Returns authenticated user profile.' })
  @ApiResponse({ status: 200, description: 'Authenticated user information', type: UserResponseDto })
  @ApiResponse({ status: 401, description: 'Missing, invalid or expired token' })
  getProfile(@Req() request: Request & { user: { id: string } }) {
    return this.authService.getProfile(request.user.id);
  }

  @Post('resend-activation-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend account activation code', })
  @ApiResponse({ status: 200, description: 'Activation code request processed successfully', })
  @ApiResponse({ status: 400, description: 'Invalid email address', })
  async resendActivationCode(@Body() dto: ResendActivationCodeDto,) {
    return this.authService.resendActivationCode(dto.email);
  }

  @Get('registration-status/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check registration activation status', })
  @ApiResponse({ status: 200, description: 'Registration status retrieved successfully', })
  async getRegistrationStatus(@Param('id', ParseUUIDPipe) id: string,) {
    return this.authService.getRegistrationStatus(id);
  }
}
