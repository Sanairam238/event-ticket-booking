

import { EventRepository } from "../repositories/event.repository";
import { prisma } from "../config/prisma";

import {
    createEvent,
    getUpcomingEvents,
    searchEvents,
    updateEvent,
    addSeats,
} from "./event.service";
const eventRepository = new EventRepository(prisma);

export async function createNewEvent(input: {
    name: string;
    description: string;
    venue: string;
    category: string;
    date: Date;
    price: number;
    totalSeats: number;
}) {
    return createEvent(input, {
        generateCode: () =>
            `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        findByCode: (code) => eventRepository.findByCode(code),
        createEvent: (data) => eventRepository.createEvent(data),
    });
}

export async function getAllUpcomingEvents() {
    return getUpcomingEvents({
        findUpcomingEvents: () => eventRepository.findUpcomingEvents(),
    });
}



export async function searchAvailableEvents(filters: {
    name?: string;
    venue?: string;
    category?: string;
    date?: string;
    minPrice?: number;
    maxPrice?: number;
}) {
    return searchEvents(filters, {
        searchEvents: (filters) => eventRepository.searchEvents(filters),
    });
}

export async function updateExistingEvent(
    id: string,
    data: {
        name?: string;
        description?: string;
        venue?: string;
        category?: string;
        date?: Date;
        price?: number;
    }
) {
    return updateEvent(id, data, {
        updateEvent: (id, data) =>
            eventRepository.updateEvent(id, data),
    });
}
export async function deleteExistingEvent(id: string) {
    return eventRepository.deleteEvent(id);
}
export async function addSeatsToEvent(id: string, seats: number) {
    return addSeats(id, seats, {
        addSeats: (eventId, count) =>
            eventRepository.addSeats(eventId, count),
    });
}
