import { registerUser, loginUser } from "./auth.service";
import { UserRepository } from "../repositories/user.repository";
import { prisma } from "../config/prisma";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/token";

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

export async function login(email: string, password: string) {
    const user = await loginUser(
        { email, password },
        {
            findByEmail: (email) => userRepository.findByEmail(email),
            comparePassword,
        }
    );

    const token = generateToken(user);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        token,
    };
}