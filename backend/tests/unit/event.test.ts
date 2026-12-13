
import {
    createEvent,
    getUpcomingEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats,
} from "../../src/services/event.service";
describe("Event Service", () => {
    const mockDependencies = {
        generateCode: jest.fn().mockReturnValue("EVT001"),
        findByCode: jest.fn().mockResolvedValue(null),
        createEvent: jest.fn().mockImplementation(async (data) => ({
            id: "event-1",
            ...data,
        })),
    };

    const validEvent = {
        name: "Tech Conference",
        description: "Technology conference",
        venue: "Bangalore",
        category: "Technology",
        date: new Date("2027-06-15T10:00:00"),
        price: 500,
        totalSeats: 100,
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockDependencies.findByCode.mockResolvedValue(null);
        mockDependencies.generateCode.mockReturnValue("EVT001");
    });

    it("should create an event with valid details", async () => {
        const result = await createEvent(validEvent, mockDependencies);

        expect(result.name).toBe("Tech Conference");
        expect(result.code).toBe("EVT001");
        expect(result.availableSeats).toBe(100);
        expect(mockDependencies.createEvent).toHaveBeenCalled();
    });

    it("should reject events with past dates", async () => {
        const pastEvent = {
            ...validEvent,
            date: new Date("2020-01-01T10:00:00"),
        };

        await expect(
            createEvent(pastEvent, mockDependencies)
        ).rejects.toThrow("Event date cannot be in the past");
    });

    it("should reject events with zero or negative seats", async () => {
        const invalidEvent = {
            ...validEvent,
            totalSeats: 0,
        };

        await expect(
            createEvent(invalidEvent, mockDependencies)
        ).rejects.toThrow("Total seats must be a positive number");
    });

    it("should reject events with negative ticket prices", async () => {
        const invalidEvent = {
            ...validEvent,
            price: -100,
        };

        await expect(
            createEvent(invalidEvent, mockDependencies)
        ).rejects.toThrow("Price cannot be negative");
    });
});

describe("Get Upcoming Events", () => {
    const mockFindUpcomingEvents = jest.fn();

    const dependencies = {
        findUpcomingEvents: mockFindUpcomingEvents,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should return all upcoming events", async () => {
        const upcomingEvents = [
            {
                id: "event-1",
                name: "Tech Conference",
                date: new Date("2027-06-15"),
            },
            {
                id: "event-2",
                name: "Music Festival",
                date: new Date("2027-07-20"),
            },
        ];

        mockFindUpcomingEvents.mockResolvedValue(upcomingEvents);

        const result = await getUpcomingEvents(dependencies);

        expect(result).toEqual(upcomingEvents);
        expect(mockFindUpcomingEvents).toHaveBeenCalled();
    });

    it("should return an empty array when no upcoming events exist", async () => {
        mockFindUpcomingEvents.mockResolvedValue([]);

        const result = await getUpcomingEvents(dependencies);

        expect(result).toEqual([]);
    });
});

describe("Search Events", () => {
    const mockSearchEvents = jest.fn();

    const dependencies = {
        searchEvents: mockSearchEvents,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should search events by name", async () => {
        const events = [
            { id: "event-1", name: "Tech Conference" },
        ];

        mockSearchEvents.mockResolvedValue(events);

        const result = await searchEvents(
            { name: "Tech" },
            dependencies
        );

        expect(result).toEqual(events);
        expect(mockSearchEvents).toHaveBeenCalledWith({
            name: "Tech",
        });
    });

    it("should return all events when no filters are provided", async () => {
        mockSearchEvents.mockResolvedValue([]);

        const result = await searchEvents({}, dependencies);

        expect(result).toEqual([]);
        expect(mockSearchEvents).toHaveBeenCalledWith({});
    });
});

describe("Update Event", () => {
    const mockUpdateEvent = jest.fn();

    const dependencies = {
        updateEvent: mockUpdateEvent,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should update an event successfully", async () => {
        const updatedEvent = {
            id: "event-1",
            name: "Updated Tech Conference",
            price: 600,
        };

        mockUpdateEvent.mockResolvedValue(updatedEvent);

        const result = await updateEvent(
            "event-1",
            { name: "Updated Tech Conference", price: 600 },
            dependencies
        );

        expect(result).toEqual(updatedEvent);
        expect(mockUpdateEvent).toHaveBeenCalledWith(
            "event-1",
            { name: "Updated Tech Conference", price: 600 }
        );
    });

    it("should reject an update with a past event date", async () => {
        await expect(
            updateEvent(
                "event-1",
                { date: new Date("2020-01-01") },
                dependencies
            )
        ).rejects.toThrow("Event date cannot be in the past");
    });

    it("should reject an update with a negative price", async () => {
        await expect(
            updateEvent(
                "event-1",
                { price: -100 },
                dependencies
            )
        ).rejects.toThrow("Price cannot be negative");
    });
});
describe("deleteEvent", () => {
    it("should delete an existing event", async () => {
        const mockDeleteEvent = jest.fn().mockResolvedValue({
            id: "event-1",
            name: "Tech Conference",
        });

        const result = await deleteEvent("event-1", {
            deleteEvent: mockDeleteEvent,
        });

        expect(mockDeleteEvent).toHaveBeenCalledWith("event-1");
        expect(result).toEqual({
            id: "event-1",
            name: "Tech Conference",
        });
    });
});
describe("Add Seats", () => {
    it("should increase total and available seats", async () => {
        const mockAddSeats = jest.fn().mockResolvedValue({
            id: "event-1",
            totalSeats: 120,
            availableSeats: 120,
        });

        const result = await addSeats("event-1", 20, {
            addSeats: mockAddSeats,
        });

        expect(mockAddSeats).toHaveBeenCalledWith("event-1", 20);
        expect(result.totalSeats).toBe(120);
        expect(result.availableSeats).toBe(120);
    });

    it("should reject zero or negative seats", async () => {
        const mockAddSeats = jest.fn();

        await expect(
            addSeats("event-1", 0, { addSeats: mockAddSeats })
        ).rejects.toThrow("Seats must be a positive integer");

        expect(mockAddSeats).not.toHaveBeenCalled();
    });
});


