
type RegisterInput = {
    name: string;
    email: string;
    password: string;
};

type User = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: "CUSTOMER";
};

type AuthDependencies = {
    findByEmail: (email: string) => Promise<User | null>;
    hashPassword: (password: string) => Promise<string>;
    createUser: (data: Omit<User, "id">) => Promise<User>;
};

export async function registerUser(
    input: RegisterInput,
    dependencies: AuthDependencies
): Promise<User> {
    const existingUser = await dependencies.findByEmail(input.email);

    if (existingUser) {
        throw new Error("Email already registered");
    }

    const hashedPassword = await dependencies.hashPassword(input.password);

    return dependencies.createUser({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        role: "CUSTOMER",
    });
}
