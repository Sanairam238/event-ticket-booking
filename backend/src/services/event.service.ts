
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

type UpcomingEventDependencies = {
    findUpcomingEvents: () => Promise<any[]>;
};

export async function getUpcomingEvents(
    dependencies: UpcomingEventDependencies
) {
    return dependencies.findUpcomingEvents();
}

type EventSearchFilters = {
    name?: string;
    venue?: string;
    category?: string;
    date?: string;
    minPrice?: number;
    maxPrice?: number;
};

type SearchEventDependencies = {
    searchEvents: (filters: EventSearchFilters) => Promise<any[]>;
};

export async function searchEvents(
    filters: EventSearchFilters,
    dependencies: SearchEventDependencies
) {
    return dependencies.searchEvents(filters);
}

type UpdateEventInput = {
    name?: string;
    description?: string;
    venue?: string;
    category?: string;
    date?: Date;
    price?: number;
};

type UpdateEventDependencies = {
    updateEvent: (
        id: string,
        data: UpdateEventInput
    ) => Promise<any>;
};

export async function updateEvent(
    id: string,
    input: UpdateEventInput,
    dependencies: UpdateEventDependencies
) {
    if (input.date && new Date(input.date) < new Date()) {
        throw new Error("Event date cannot be in the past");
    }

    if (input.price !== undefined && input.price < 0) {
        throw new Error("Price cannot be negative");
    }

    return dependencies.updateEvent(id, input);
}
export async function deleteEvent(
    id: string,
    dependencies: {
        deleteEvent: (id: string) => Promise<any>;
    }
) {
    return dependencies.deleteEvent(id);
}
export async function addSeats(
    id: string,
    seats: number,
    dependencies: {
        addSeats: (id: string, seats: number) => Promise<any>;
    }
) {
    if (!Number.isInteger(seats) || seats <= 0) {
        throw new Error("Seats must be a positive integer");
    }

    return dependencies.addSeats(id, seats);
}


