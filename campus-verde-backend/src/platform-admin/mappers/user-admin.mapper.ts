import { User } from '../../users/entities/user.entity';

export class UserAdminMapper {
    static toResponse(user: User) {
        return {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            course: user.course,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt,
        };
    }

    static toResponseList(users: User[]) {
        return users.map(user => this.toResponse(user));
    }
}