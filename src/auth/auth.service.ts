import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from "./createUserDto";
import { PrismaService } from "../../prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { addMinutes } from 'date-fns';

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma:PrismaService,
        private readonly jwtService: JwtService
   ){
        // Schedule cleanup every 5 minutes
        setInterval(async () => {
            try {
                await this.prisma.blacklistedToken.deleteMany({
                    where: { expiresAt: { lt: new Date() } }
                });
            } catch (e) {
                // Optionally log error
            }
        }, CLEANUP_INTERVAL_MS);
    }
    getAuth(): string {
        return "Authorization";
    }

    async signupAuth(createUserDto: CreateUserDto) {
        try {
            const findUser = await this.prisma.user.findUnique({
                where: {
                    email: createUserDto.email
                }
            });
            if (findUser) {
                throw new HttpException('User already exists', HttpStatus.CONFLICT);
            }
            const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
            console.log('DEBUG hashedPassword:', hashedPassword);
            const user = await this.prisma.user.create({
                data: {
                    name: createUserDto.name,
                    email: createUserDto.email,
                    password: hashedPassword,
                },
            });
            return user;
        }
        catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new Error(`Error occurs: ${error.message || error}`);
        }
    }

    async loginAuth(loginDto: { email: string; password: string }) {
        try {
            const user = await this.prisma.user.findUnique({
                where: {
                    email: loginDto.email
                }
            });
            if (!user || !user.password) {
                throw new HttpException('User not found or password not set', HttpStatus.NOT_FOUND);
            }
            const isPasswordValid = await bcrypt.compare(loginDto.password, user.password as string);
            if (!isPasswordValid) {
                throw new HttpException('Invalid password', HttpStatus.UNAUTHORIZED);
            }
            const payload = { sub: user.id, email: user.email };
            const accessToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_SECRET || 'default_secret',
                expiresIn: '1h', // access token 1 hour
            });
            const refreshToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_SECRET || 'default_secret',
                expiresIn: '7d', // refresh token 7 days
            });

            return {
                message: 'Login successful',
                accessToken,
                refreshToken,
                user: { id: user.id, email: user.email, name: user.name },
            };
        }
        catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new Error(`Error occurs: ${error.message || error}`);
        }
    }

    async refreshAccessToken(refreshToken: string) {
        // Check DB for blacklisted refresh token
        const blacklisted = await this.prisma.blacklistedToken.findUnique({
            where: { token: refreshToken }
        });
        if (blacklisted && blacklisted.type === 'refresh') {
            // 440 Login Timeout (custom, not in HttpStatus)
            throw new HttpException('Refresh token blacklisted', 440);
        }
        try {
            const decoded = this.jwtService.verify(refreshToken, { secret: process.env.JWT_SECRET || 'default_secret' });
            const payload = { sub: decoded.sub, email: decoded.email };
            const accessToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_SECRET || 'default_secret',
                expiresIn: '2m',
            });
            return { accessToken };
        } catch (err) {
            // 440 Login Timeout for expired/invalid refresh
            throw new HttpException('Invalid or expired refresh token', 440);
        }
    }

    async logout(token: string, type: 'access' | 'refresh') {
        // Calculate expiry for blacklist
        let expiresAt = new Date();
        if (type === 'access') {
            expiresAt = addMinutes(new Date(), 2);
        } else {
            expiresAt = addMinutes(new Date(), 10);
        }
        await this.prisma.blacklistedToken.create({
            data: {
                token,
                type,
                expiresAt
            }
        });
        return { message: 'Token blacklisted (logout)', token, type };
    }

    async isAccessBlacklisted(token: string) {
        const blacklisted = await this.prisma.blacklistedToken.findUnique({
            where: { token }
        });
        return !!(blacklisted && blacklisted.type === 'access');
    }
}