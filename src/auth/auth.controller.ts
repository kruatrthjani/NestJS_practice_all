import { Controller, Get, Post, Body, HttpCode, Req } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { CreateUserDto } from "./createUserDto";
import { RefreshDto } from "./dto/refresh.dto";

@Controller("/auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Get()
    getAuth(): string {
        return this.authService.getAuth();
    }

    @Post('signup')
    create(@Body() createUserDto: CreateUserDto) {
        return this.authService.signupAuth(createUserDto);
    }

    @Post('login')
    @HttpCode(200)
    login(@Body() loginDto: { email: string; password: string }) {
        return this.authService.loginAuth(loginDto);
    }

    @Post('refresh')
    @HttpCode(200)
    refresh(@Body() body: RefreshDto) {
        return this.authService.refreshAccessToken(body.refreshToken);
    }

    @Post('logout')
    @HttpCode(200)
    async logout(@Req() req: any, @Body() body: { refreshToken: string }) {
        // Blacklist both access and refresh tokens
        const authHeader = req.headers['authorization'];
        if (!authHeader) {
            return { message: 'No access token provided' };
        }
        const [bearer, accessToken] = authHeader.split(' ');
        if (bearer !== 'Bearer' || !accessToken) {
            return { message: 'Invalid access token format' };
        }
        const refreshToken = body.refreshToken;
        await this.authService.logout(accessToken, 'access');
        if (refreshToken) {
            await this.authService.logout(refreshToken, 'refresh');
        }
        return { message: 'Logged out and tokens blacklisted' };
    }
}