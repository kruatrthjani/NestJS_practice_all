import { Injectable } from '@nestjs/common';
import { UserRepository } from './repository/user.repository';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async getProfile(userId: string) {
    // Placeholder logic
    return this.userRepository.findById(userId);
  }

  async updateProfile(userId: string, dto: UpdateUserDto) {
    // Placeholder logic
    return this.userRepository.update(userId, dto);
  }

  async addAddress(userId: string, dto: CreateAddressDto) {
    // Placeholder logic
    return this.userRepository.addAddress(userId, dto);
  }

  async getAddresses(userId: string) {
    // Placeholder logic
    return this.userRepository.getAddresses(userId);
  }
}
