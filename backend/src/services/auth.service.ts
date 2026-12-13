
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
    role: "CUSTOMER" | "ADMIN";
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
        throw new Error("Invalid email address");
    }

    if (!input.password || !input.password.trim()) {
        throw new Error("Password is required");
    }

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

// LOGIN

type LoginInput = {
    email: string;
    password: string;
};

type LoginDependencies = {
    findByEmail: (email: string) => Promise<User | null>;
    comparePassword: (
        password: string,
        hashedPassword: string
    ) => Promise<boolean>;
};

export async function loginUser(
    input: LoginInput,
    dependencies: LoginDependencies
): Promise<User> {
    const user = await dependencies.findByEmail(input.email);

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await dependencies.comparePassword(
        input.password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    return user;
}
