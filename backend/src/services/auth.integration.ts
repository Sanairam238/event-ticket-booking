import { registerUser } from "./auth.service";
import { UserRepository } from "../repositories/user.repository";
import { prisma } from "../config/prisma";
import { hashPassword } from "../utils/password";

const userRepository = new UserRepository(prisma);

export async function register(
    name: string,
    email: string,
    password: string
) {
    return registerUser(
        { name, email, password },
        {
            findByEmail: (email) => userRepository.findByEmail(email),
            hashPassword,
            createUser: (data) => userRepository.createUser(data),
        }
    );
}