import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TripResponse } from '../trip.dto';

@Component({
    selector: 'app-trip-complete-dialog',
    templateUrl: './trip-complete-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TripCompleteDialogComponent {
    readonly trip = input.required<TripResponse>();
    readonly isCompleting = input(false);

    readonly confirmed = output<TripResponse>();
    readonly cancelled = output<void>();
}
