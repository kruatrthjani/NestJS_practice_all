import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    // Skip authentication for /auth routes (login/signup/refresh/logout)
    if (request.url.startsWith('/auth')) {
      return true;
    }

    if (!authHeader) {
      throw new HttpException('No authorization header', HttpStatus.UNAUTHORIZED);
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new HttpException('Invalid authorization format', HttpStatus.UNAUTHORIZED);
    }

    if (await this.authService.isAccessBlacklisted(token)) {
      throw new HttpException('Token blacklisted', HttpStatus.UNAUTHORIZED);
    }

    try {
      const decoded = this.jwtService.verify(token, { secret: process.env.JWT_SECRET || 'default_secret' });
      request.user = decoded;
      return true;
    } catch (err) {
      // 401 for expired/invalid access token
      throw new HttpException('Invalid or expired access token', HttpStatus.UNAUTHORIZED);
    }
  }
}