import { Component, ChangeDetectionStrategy, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { AssignedTripSortBy, TripsService } from '../trips.service';
import { TRIP_STATUSES, TRIP_STATUS_BADGE_CLASSES, TRIP_STATUS_LABELS } from '../trip.dto';
import { SortOrder, pageWindow } from '../../../../core/http/paginated';
import { toOneOf, toPage } from '../../../../core/routing/query-params';

const PAGE_SIZE = 10;
const SORT_FIELDS: AssignedTripSortBy[] = ['id', 'scheduledDeparture'];
const SORT_ORDERS: SortOrder[] = ['asc', 'desc'];

const DEFAULT_SORT_BY: AssignedTripSortBy = 'scheduledDeparture';
const DEFAULT_ORDER: SortOrder = 'asc';

@Component({
    selector: 'app-trip-assigned',
    templateUrl: './trip-assigned.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe]
})
export class TripAssignedComponent {
    private readonly tripsService = inject(TripsService);
    private readonly router = inject(Router);

    readonly page = input(1, { transform: toPage });
    readonly status = input(null, { transform: toOneOf(TRIP_STATUSES) });
    readonly sortBy = input<AssignedTripSortBy, string | undefined>(DEFAULT_SORT_BY, { transform: value => toOneOf(SORT_FIELDS)(value) ?? DEFAULT_SORT_BY });
    readonly order = input<SortOrder, string | undefined>(DEFAULT_ORDER, { transform: value => toOneOf(SORT_ORDERS)(value) ?? DEFAULT_ORDER });

    readonly statuses = TRIP_STATUSES;
    readonly statusLabels = TRIP_STATUS_LABELS;
    readonly statusBadgeClasses = TRIP_STATUS_BADGE_CLASSES;

    readonly tripsResource = rxResource({
        params: () => ({
            page: this.page(),
            limit: PAGE_SIZE,
            status: this.status(),
            sortBy: this.sortBy(),
            order: this.order(),
        }),
        stream: ({ params }) => this.tripsService.getAssigned(params),
    });

    private readonly tripsPage = computed(() => this.tripsResource.hasValue() ? this.tripsResource.value() : undefined);

    readonly trips = computed(() => this.tripsPage()?.items ?? []);
    readonly total = computed(() => this.tripsPage()?.meta.total);
    readonly totalPages = computed(() => this.tripsPage()?.meta.totalPages ?? 1);
    readonly pages = computed(() => pageWindow(this.page(), this.totalPages()));

    constructor() {
        effect(() => {
            const totalPages = this.totalPages();
            if (this.tripsResource.hasValue() && this.page() > totalPages) {
                this.navigate({ page: totalPages === 1 ? null : totalPages }, true);
            }
        });
    }

    onStatusChange(value: string): void {
        this.navigate({ status: value || null, page: null });
    }

    toggleOrder(): void {
        const order: SortOrder = this.order() === 'asc' ? 'desc' : 'asc';
        this.navigate({ sortBy: null, order: order === DEFAULT_ORDER ? null : order, page: null });
    }

    goToPage(page: number): void {
        if (page >= 1 && page <= this.totalPages() && page !== this.page()) {
            this.navigate({ page: page === 1 ? null : page });
        }
    }

    private navigate(queryParams: Record<string, string | number | null>, replaceUrl = false): void {
        this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl });
    }
}
