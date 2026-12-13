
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

    // 1. Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
        throw new Error("Invalid email address");
    }

    // 2. Validate password
    if (!input.password || !input.password.trim()) {
        throw new Error("Password is required");
    }

    // 3. Check duplicate email
    const existingUser = await dependencies.findByEmail(input.email);

    if (existingUser) {
        throw new Error("Email already registered");
    }

    // 4. Hash password
    const hashedPassword = await dependencies.hashPassword(input.password);

    // 5. Create user
    return dependencies.createUser({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        role: "CUSTOMER",
    });
}

