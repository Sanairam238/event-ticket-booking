
type CreateEventInput = {
    name: string;
    description: string;
    venue: string;
    category: string;
    date: Date;
    price: number;
    totalSeats: number;
};

type EventDependencies = {
    generateCode: () => string;
    findByCode: (code: string) => Promise<any>;
    createEvent: (data: any) => Promise<any>;
};

export async function createEvent(
    input: CreateEventInput,
    dependencies: EventDependencies
) {
    if (new Date(input.date) < new Date()) {
        throw new Error("Event date cannot be in the past");
    }

    if (!Number.isInteger(input.totalSeats) || input.totalSeats <= 0) {
        throw new Error("Total seats must be a positive number");
    }

    if (input.price < 0) {
        throw new Error("Price cannot be negative");
    }

    const code = dependencies.generateCode();

    const existingEvent = await dependencies.findByCode(code);

    if (existingEvent) {
        throw new Error("Event code already exists");
    }

    return dependencies.createEvent({
        ...input,
        code,
        availableSeats: input.totalSeats,
    });
}
