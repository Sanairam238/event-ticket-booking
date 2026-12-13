import {
    hashPassword,
    comparePassword
} from "../../src/utils/password";

describe("Password Utilities", () => {
    it("should hash a password and verify it correctly", async () => {
        const password = "SecurePass123!";

        const hashedPassword = await hashPassword(password);

        expect(hashedPassword).not.toBe(password);

        expect(
            await comparePassword(password, hashedPassword)
        ).toBe(true);

        expect(
            await comparePassword("WrongPassword", hashedPassword)
        ).toBe(false);
    });
});