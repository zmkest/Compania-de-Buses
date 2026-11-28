import { Component, ChangeDetectionStrategy, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TripsService } from '../trips.service';
import { TRIP_SEAT_STATUS_CLASSES, TRIP_SEAT_STATUS_LABELS, TripSeat, TripSeatStatus } from '../trip.dto';

const SEATS_PER_COLUMN = 4;
const LEGEND: TripSeatStatus[] = ['FREE', 'RESERVED', 'SOLD', 'UNAVAILABLE'];

@Component({
    selector: 'app-trip-seat-map',
    templateUrl: './trip-seat-map.component.html',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class TripSeatMapComponent {
    private readonly tripsService = inject(TripsService);

    readonly tripId = input.required<number>();

    readonly legend = LEGEND;
    readonly statusLabels = TRIP_SEAT_STATUS_LABELS;
    readonly statusClasses = TRIP_SEAT_STATUS_CLASSES;

    readonly seatMapResource = rxResource({
        params: () => this.tripId(),
        stream: ({ params }) => this.tripsService.getSeatMap(params),
    });

    readonly seatMap = computed(() => this.seatMapResource.hasValue() ? this.seatMapResource.value() : undefined);

    readonly columns = computed(() => {
        const seats = this.seatMap()?.seats ?? [];
        const columns: (TripSeat | null)[][] = [];
        for (let i = 0; i < seats.length; i += SEATS_PER_COLUMN) {
            const column = seats.slice(i, i + SEATS_PER_COLUMN);
            columns.push([...column.slice(0, SEATS_PER_COLUMN / 2), null, ...column.slice(SEATS_PER_COLUMN / 2)]);
        }
        return columns;
    });
}
