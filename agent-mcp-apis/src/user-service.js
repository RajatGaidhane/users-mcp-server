import { ConflictError, NotFoundError } from "./errors.js";
import { createUserId, nowIso } from "./utils.js";
import { validateCreateUserPayload, validateUpdateUserPayload } from "./validators.js";

export class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async createUser(payload) {
    const input = validateCreateUserPayload(payload);
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new ConflictError("Email already exists");
    }

    const timestamp = nowIso();
    const user = {
      userId: createUserId(),
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      status: input.status,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    return this.userRepository.create(user);
  }

  async getUserById(userId) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async listUsers() {
    return this.userRepository.list();
  }

  async updateUser(userId, payload) {
    const updates = validateUpdateUserPayload(payload);
    const currentUser = await this.userRepository.findById(userId);

    if (!currentUser) {
      throw new NotFoundError("User not found");
    }

    if (updates.email && updates.email !== currentUser.email) {
      const existingUser = await this.userRepository.findByEmail(updates.email);

      if (existingUser && existingUser.userId !== userId) {
        throw new ConflictError("Email already exists");
      }
    }

    return this.userRepository.update(userId, (user) => ({
      ...user,
      ...updates,
      updatedAt: nowIso()
    }));
  }

  async deleteUser(userId) {
    const deleted = await this.userRepository.delete(userId);

    if (!deleted) {
      throw new NotFoundError("User not found");
    }

    return { userId };
  }
}
