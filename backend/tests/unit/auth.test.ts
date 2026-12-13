
import { registerUser } from "../../src/services/auth.service";

describe("User Registration", () => {
    const mockDependencies = {
        findByEmail: jest.fn(),
        hashPassword: jest.fn(),
        createUser: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();

        mockDependencies.findByEmail.mockResolvedValue(null);
        mockDependencies.hashPassword.mockResolvedValue("hashed-password");
        mockDependencies.createUser.mockImplementation(async (user) => ({
            id: "user-1",
            ...user,
        }));
    });

    it("should register a user with valid details", async () => {
        const input = {
            name: "Sana",
            email: "sana@example.com",
            password: "SecurePass123!",
        };

        const result = await registerUser(input, mockDependencies);

        expect(mockDependencies.findByEmail)
            .toHaveBeenCalledWith(input.email);

        expect(mockDependencies.hashPassword)
            .toHaveBeenCalledWith(input.password);

        expect(mockDependencies.createUser).toHaveBeenCalledWith({
            name: input.name,
            email: input.email,
            password: "hashed-password",
            role: "CUSTOMER",
        });

        expect(result).toEqual({
            id: "user-1",
            name: input.name,
            email: input.email,
            password: "hashed-password",
            role: "CUSTOMER",
        });
    });

    it("should reject registration if email already exists", async () => {
        const input = {
            name: "Sana",
            email: "sana@example.com",
            password: "SecurePass123!",
        };

        mockDependencies.findByEmail.mockResolvedValue({
            id: "existing-user",
            name: "Existing User",
            email: "sana@example.com",
            password: "hashed-password",
            role: "CUSTOMER",
        });

        await expect(
            registerUser(input, mockDependencies)
        ).rejects.toThrow("Email already registered");

        expect(mockDependencies.hashPassword).not.toHaveBeenCalled();
        expect(mockDependencies.createUser).not.toHaveBeenCalled();
    });

});
