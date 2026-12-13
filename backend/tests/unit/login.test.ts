import { loginUser } from "../../src/services/auth.service";

describe("User Login", () => {
    const mockDependencies = {
        findByEmail: jest.fn(),
        comparePassword: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should login a user with valid credentials", async () => {
        const user = {
            id: "user-1",
            name: "Sana",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER" as const,
        };

        mockDependencies.findByEmail.mockResolvedValue(user);
        mockDependencies.comparePassword.mockResolvedValue(true);

        const result = await loginUser(
            {
                email: "sana@example.com",
                password: "SecurePass123!",
            },
            mockDependencies
        );

        expect(mockDependencies.findByEmail)
            .toHaveBeenCalledWith("sana@example.com");

        expect(mockDependencies.comparePassword)
            .toHaveBeenCalledWith("SecurePass123!", "hashed-password");

        expect(result).toEqual(user);
    });

    it("should reject login if user does not exist", async () => {
        mockDependencies.findByEmail.mockResolvedValue(null);

        await expect(
            loginUser(
                {
                    email: "unknown@example.com",
                    password: "SecurePass123!",
                },
                mockDependencies
            )
        ).rejects.toThrow("Invalid email or password");

        expect(mockDependencies.comparePassword).not.toHaveBeenCalled();
    });

    it("should reject login with incorrect password", async () => {
        mockDependencies.findByEmail.mockResolvedValue({
            id: "user-1",
            name: "Sana",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER",
        });

        mockDependencies.comparePassword.mockResolvedValue(false);

        await expect(
            loginUser(
                {
                    email: "sana@example.com",
                    password: "WrongPassword",
                },
                mockDependencies
            )
        ).rejects.toThrow("Invalid email or password");
    });
});