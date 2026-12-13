
import { EventRepository } from "../repositories/event.repository";
import { prisma } from "../config/prisma";
import { createEvent } from "./event.service";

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
