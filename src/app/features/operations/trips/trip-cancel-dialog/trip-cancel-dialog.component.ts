import { Component, ChangeDetectionStrategy, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ETripStatus, TripResponse } from '../trip.dto';

@Component({
    selector: 'app-trip-cancel-dialog',
    templateUrl: './trip-cancel-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TripCancelDialogComponent {
    readonly trip = input.required<TripResponse>();
    readonly isCancelling = input(false);

    readonly confirmed = output<TripResponse>();
    readonly dismissed = output<void>();

    readonly isInProgress = computed(() => this.trip().status === ETripStatus.IN_PROGRESS);
}
