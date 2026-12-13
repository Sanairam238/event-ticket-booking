import type { PrismaClient } from "../../src/generated/prisma/client";
import { UserRepository } from "../../src/repositories/user.repository";

describe("User Repository", () => {
    const mockPrisma = {
        user: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
    };

    let userRepository: UserRepository;

    beforeEach(() => {
        jest.clearAllMocks();
        userRepository = new UserRepository(
            mockPrisma as unknown as PrismaClient
        );
    });

    it("should find a user by email", async () => {
        const user = {
            id: "user-1",
            name: "Sana",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER",
        };

        mockPrisma.user.findUnique.mockResolvedValue(user);

        const result = await userRepository.findByEmail("sana@example.com");

        expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
            where: { email: "sana@example.com" },
        });
        expect(result).toEqual(user);
    });

    it("should create a new user", async () => {
        const userData = {
            name: "Sana",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER" as const,
        };

        const createdUser = {
            id: "user-1",
            ...userData,
        };

        mockPrisma.user.create.mockResolvedValue(createdUser);

        const result = await userRepository.createUser(userData);

        expect(mockPrisma.user.create).toHaveBeenCalledWith({
            data: userData,
        });
        expect(result).toEqual(createdUser);
    });
});