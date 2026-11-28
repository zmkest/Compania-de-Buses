import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TripResponse } from '../trip.dto';

@Component({
    selector: 'app-trip-start-dialog',
    templateUrl: './trip-start-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TripStartDialogComponent {
    readonly trip = input.required<TripResponse>();
    readonly isStarting = input(false);

    readonly confirmed = output<TripResponse>();
    readonly cancelled = output<void>();
}
