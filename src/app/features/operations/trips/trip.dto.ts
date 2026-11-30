import { TerminalDetail } from '../../network/terminals/terminal.dto';
import { EBusStatus } from '../../fleet/buses/bus.enum';

export enum ETripStatus {
    SCHEDULED = 'SCHEDULED',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

export const TRIP_STATUSES = Object.values(ETripStatus);

export const TRIP_STATUS_LABELS: Record<ETripStatus, string> = {
    [ETripStatus.SCHEDULED]: 'Programado',
    [ETripStatus.IN_PROGRESS]: 'En curso',
    [ETripStatus.COMPLETED]: 'Completado',
    [ETripStatus.CANCELLED]: 'Cancelado',
};

export const TRIP_STATUS_BADGE_CLASSES: Record<ETripStatus, string> = {
    [ETripStatus.SCHEDULED]: 'bg-blue-100 text-blue-700',
    [ETripStatus.IN_PROGRESS]: 'bg-amber-100 text-amber-700',
    [ETripStatus.COMPLETED]: 'bg-emerald-100 text-emerald-700',
    [ETripStatus.CANCELLED]: 'bg-red-100 text-red-700',
};

export type TripStatusStats = { total: number } & Record<ETripStatus, number>;

type TripTerminal = Pick<TerminalDetail, 'id' | 'name' | 'city'>;

export interface Trip {
    id: number;
    routeId: number;
    frequencyId: number | null;
    busId: number | null;
    rotationId: number | null;
    scheduledDeparture: string;
    scheduledArrival: string;
    estimatedArrival: string;
    actualDeparture: string | null;
    actualArrival: string | null;
    price: string;
    status: ETripStatus;
    durationMinutes: number;
    createdAt: string;
    updatedAt: string;
}

export interface TripResponse extends Trip {
    route: { id: number; origin: TripTerminal; destination: TripTerminal };
    bus: { id: number; plate: string; model: string } | null;
}

export type CrewPosition = 'DRIVER' | 'ASSISTANT';

export const CREW_POSITION_LABELS: Record<CrewPosition, string> = {
    DRIVER: 'Conductor',
    ASSISTANT: 'Asistente',
};

export interface TripCrewMember {
    id: number;
    document: string;
    name: string;
    position: CrewPosition;
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

export interface TripDetail extends Trip {
    route: { id: number; distanceKm: number; durationMinutes: number; origin: TripTerminal; destination: TripTerminal };
    bus: { id: number; plate: string; model: string; status: EBusStatus } | null;
    rotation: { id: number; name: string } | null;
    crew: TripCrewMember[];
    totalSeats: number | null;
    seatsLeft: number | null;
}

export type TripSeatStatus = 'FREE' | 'RESERVED' | 'SOLD' | 'UNAVAILABLE';

export const TRIP_SEAT_STATUS_LABELS: Record<TripSeatStatus, string> = {
    FREE: 'Libre',
    RESERVED: 'Reservado',
    SOLD: 'Vendido',
    UNAVAILABLE: 'No disponible',
};

export const TRIP_SEAT_STATUS_CLASSES: Record<TripSeatStatus, string> = {
    FREE: 'border-brand-navy bg-brand-mint text-brand-navy',
    RESERVED: 'border-amber-400 bg-amber-100 text-amber-700',
    SOLD: 'border-red-400 bg-red-100 text-red-700',
    UNAVAILABLE: 'border-gray-300 bg-gray-100 text-gray-400 line-through',
};

export interface TripSeat {
    number: number;
    status: TripSeatStatus;
}

export interface TripSeatMap {
    tripId: number;
    seatsLeft: number;
    seats: TripSeat[];
}

export type ManifestTicketStatus = 'PAID' | 'BOARDED';

export const MANIFEST_STATUS_LABELS: Record<ManifestTicketStatus, string> = {
    PAID: 'Por abordar',
    BOARDED: 'Abordado',
};

export const MANIFEST_STATUS_BADGE_CLASSES: Record<ManifestTicketStatus, string> = {
    PAID: 'bg-amber-100 text-amber-700',
    BOARDED: 'bg-emerald-100 text-emerald-700',
};

export interface ManifestPassenger {
    ticketId: number;
    seatNumber: number;
    status: ManifestTicketStatus;
    passenger: { id: number; document: string; name: string; phone: string | null };
}

export interface TripManifest {
    id: number;
    status: ETripStatus;
    scheduledDeparture: string;
    actualDeparture: string | null;
    route: { origin: TripTerminal; destination: TripTerminal };
    bus: { id: number; plate: string } | null;
    totalPassengers: number;
    boarded: number;
    pending: number;
    passengers: ManifestPassenger[];
}

export const MAX_GENERATION_DAYS = 31;

export const START_WINDOW_MINUTES = 60;

export interface GenerateTripsDto {
    from: string;
    to: string;
    routeId?: number;
}

export interface GeneratedUnassigned {
    frequencyId: number;
    scheduledDeparture: string;
    code: string;
    message: string;
    conflictTripId?: number;
}

export interface GenerateTripsResult {
    created: number;
    skipped: number;
    assigned: number;
    unassigned: GeneratedUnassigned[];
}

export interface CreateTripDto {
    routeId: number;
    busId: number;
    scheduledDeparture: string;
    price: number;
}

export interface UpdateTripDto {
    scheduledDeparture?: string;
    busId?: number | null;
    price?: number;
}
