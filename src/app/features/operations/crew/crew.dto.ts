export enum ECrewPosition {
    DRIVER = 'DRIVER',
    ASSISTANT = 'ASSISTANT',
}

export enum ECrewStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED',
}

export const CREW_POSITIONS = Object.values(ECrewPosition);
export const CREW_STATUSES = Object.values(ECrewStatus);

export const CREW_POSITION_LABELS: Record<ECrewPosition, string> = {
    [ECrewPosition.DRIVER]: 'Conductor',
    [ECrewPosition.ASSISTANT]: 'Asistente',
};

export const CREW_STATUS_LABELS: Record<ECrewStatus, string> = {
    [ECrewStatus.ACTIVE]: 'Activo',
    [ECrewStatus.INACTIVE]: 'Inactivo',
    [ECrewStatus.SUSPENDED]: 'Suspendido',
};

export const CREW_STATUS_BADGE_CLASSES: Record<ECrewStatus, string> = {
    [ECrewStatus.ACTIVE]: 'bg-emerald-100 text-emerald-700',
    [ECrewStatus.INACTIVE]: 'bg-gray-100 text-gray-600',
    [ECrewStatus.SUSPENDED]: 'bg-red-100 text-red-700',
};

export interface CrewMember {
    id: number;
    userId: number | null;
    document: string;
    name: string;
    position: ECrewPosition;
    licenseNumber: string | null;
    licenseExpiresAt: string | null;
    status: ECrewStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCrewMemberDto {
    document: string;
    name: string;
    position: ECrewPosition;
    licenseNumber?: string;
    licenseExpiresAt?: string;
    userId?: number;
}
