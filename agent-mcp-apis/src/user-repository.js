import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../data");
const usersFilePath = path.join(dataDir, "users.json");

export class UserRepository {
  async readUsers() {
    await mkdir(dataDir, { recursive: true });

    try {
      const raw = await readFile(usersFilePath, "utf-8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      if (error.code === "ENOENT") {
        await this.writeUsers([]);
        return [];
      }

      throw error;
    }
  }

  async writeUsers(users) {
    await mkdir(dataDir, { recursive: true });

    const tempFile = `${usersFilePath}.tmp`;
    await writeFile(tempFile, JSON.stringify(users, null, 2), "utf-8");
    await rename(tempFile, usersFilePath);
  }

  async list() {
    return this.readUsers();
  }

  async findById(userId) {
    const users = await this.readUsers();
    return users.find((user) => user.userId === userId) || null;
  }

  async findByEmail(email) {
    const users = await this.readUsers();
    return users.find((user) => user.email === email) || null;
  }

  async create(user) {
    const users = await this.readUsers();
    users.push(user);
    await this.writeUsers(users);
    return user;
  }

  async update(userId, updater) {
    const users = await this.readUsers();
    const index = users.findIndex((user) => user.userId === userId);

    if (index === -1) {
      return null;
    }

    const updatedUser = updater(users[index]);
    users[index] = updatedUser;
    await this.writeUsers(users);
    return updatedUser;
  }

  async delete(userId) {
    const users = await this.readUsers();
    const index = users.findIndex((user) => user.userId === userId);

    if (index === -1) {
      return false;
    }

    users.splice(index, 1);
    await this.writeUsers(users);
    return true;
  }
}
