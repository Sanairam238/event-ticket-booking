
import { EventRepository } from "../../src/repositories/event.repository";

describe("Event Repository", () => {
    const mockPrisma = {
        event: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
    };

    let repository: EventRepository;

    beforeEach(() => {
        jest.clearAllMocks();
        repository = new EventRepository(mockPrisma as any);
    });

    it("should find an event by its unique code", async () => {
        const mockEvent = {
            id: "event-1",
            code: "EVT001",
            name: "Tech Conference",
        };

        mockPrisma.event.findUnique.mockResolvedValue(mockEvent);

        const result = await repository.findByCode("EVT001");

        expect(mockPrisma.event.findUnique).toHaveBeenCalledWith({
            where: { code: "EVT001" },
        });
        expect(result).toEqual(mockEvent);
    });

    it("should create a new event", async () => {
        const eventData = {
            code: "EVT001",
            name: "Tech Conference",
            description: "Technology conference",
            venue: "Bangalore",
            category: "Technology",
            date: new Date("2027-06-15T10:00:00"),
            price: 500,
            totalSeats: 100,
            availableSeats: 100,
        };

        mockPrisma.event.create.mockResolvedValue({
            id: "event-1",
            ...eventData,
        });

        const result = await repository.createEvent(eventData);

        expect(mockPrisma.event.create).toHaveBeenCalledWith({
            data: eventData,
        });
        expect(result.name).toBe("Tech Conference");
    });
    it("should delete an event by its ID", async () => {
        const mockDelete = jest.fn().mockResolvedValue({
            id: "event-1",
            name: "Tech Conference",
        });

        const mockPrisma = {
            event: {
                delete: mockDelete,
            },
        };

        const repository = new EventRepository(mockPrisma as any);

        const result = await repository.deleteEvent("event-1");

        expect(mockDelete).toHaveBeenCalledWith({
            where: { id: "event-1" },
        });

        expect(result.name).toBe("Tech Conference");
    });
    it("should increase total and available seats", async () => {
        const mockUpdate = jest.fn().mockResolvedValue({
            id: "event-1",
            totalSeats: 120,
            availableSeats: 90,
        });

        const mockPrisma = {
            event: {
                update: mockUpdate,
            },
        };

        const repository = new EventRepository(mockPrisma as any);

        const result = await repository.addSeats("event-1", 20);

        expect(mockUpdate).toHaveBeenCalledWith({
            where: { id: "event-1" },
            data: {
                totalSeats: { increment: 20 },
                availableSeats: { increment: 20 },
            },
        });

        expect(result.totalSeats).toBe(120);
        expect(result.availableSeats).toBe(90);
    });
});

