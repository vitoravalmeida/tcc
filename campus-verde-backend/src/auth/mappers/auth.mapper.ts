import { User } from '../../users/entities/user.entity';
import { UserMapper } from '../../users/mappers/user.mapper';
import { RegisterResponseDto } from '../dto/register-response.dto';

export class AuthMapper {
  static toRegisterResponse(user: User): RegisterResponseDto {
    return {
      user: UserMapper.toResponse(user),
      message: 'Account created. Check your email to activate it.',
    };
  }
}