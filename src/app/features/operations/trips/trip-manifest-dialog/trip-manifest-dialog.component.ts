import { Component, ChangeDetectionStrategy, computed, inject, input, output } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { TripsService } from '../trips.service';
import { MANIFEST_STATUS_BADGE_CLASSES, MANIFEST_STATUS_LABELS, TRIP_STATUS_BADGE_CLASSES, TRIP_STATUS_LABELS } from '../trip.dto';

@Component({
    selector: 'app-trip-manifest-dialog',
    templateUrl: './trip-manifest-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TripManifestDialogComponent {
    private readonly tripsService = inject(TripsService);

    readonly tripId = input.required<number>();

    readonly closed = output<void>();

    readonly statusLabels = TRIP_STATUS_LABELS;
    readonly statusBadgeClasses = TRIP_STATUS_BADGE_CLASSES;
    readonly passengerStatusLabels = MANIFEST_STATUS_LABELS;
    readonly passengerStatusBadgeClasses = MANIFEST_STATUS_BADGE_CLASSES;

    readonly manifestResource = rxResource({
        params: () => this.tripId(),
        stream: ({ params }) => this.tripsService.getManifest(params),
    });

    readonly manifest = computed(() => this.manifestResource.hasValue() ? this.manifestResource.value() : undefined);
}
