import { Component, ChangeDetectionStrategy, computed, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { CrewService, CrewSortBy } from '../crew.service';
import { CREW_POSITIONS, CREW_POSITION_LABELS, CREW_STATUSES, CREW_STATUS_BADGE_CLASSES, CREW_STATUS_LABELS, CrewMember } from '../crew.dto';
import { SortOrder, pageWindow } from '../../../../core/http/paginated';
import { toOneOf, toPage, toSearch } from '../../../../core/routing/query-params';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';
import { CrewFormComponent } from '../crew-form/crew-form.component';
import { AuthService } from '../../../../core/auth/auth.service';
import { EUserRole } from '../../../../core/auth/user.enum';

const PAGE_SIZE = 10;
const SORT_FIELDS: CrewSortBy[] = ['createdAt', 'name', 'licenseExpiresAt'];
const SORT_ORDERS: SortOrder[] = ['asc', 'desc'];
const LICENSE_WARNING_DAYS = 30;

const DEFAULT_SORT_BY: CrewSortBy = 'createdAt';
const DEFAULT_ORDER: SortOrder = 'desc';

type LicenseState = 'expired' | 'expiring' | 'valid';

@Component({
    selector: 'app-crew-admin',
    templateUrl: './crew-admin.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe, NgTemplateOutlet, SearchBoxComponent, CrewFormComponent]
})
export class CrewAdminComponent {
    private readonly crewService = inject(CrewService);
    private readonly router = inject(Router);
    private readonly authService = inject(AuthService);

    readonly page = input(1, { transform: toPage });
    readonly search = input('', { transform: toSearch });
    readonly position = input(null, { transform: toOneOf(CREW_POSITIONS) });
    readonly status = input(null, { transform: toOneOf(CREW_STATUSES) });
    readonly sortBy = input<CrewSortBy, string | undefined>(DEFAULT_SORT_BY, { transform: value => toOneOf(SORT_FIELDS)(value) ?? DEFAULT_SORT_BY });
    readonly order = input<SortOrder, string | undefined>(DEFAULT_ORDER, { transform: value => toOneOf(SORT_ORDERS)(value) ?? DEFAULT_ORDER });

    readonly positions = CREW_POSITIONS;
    readonly statuses = CREW_STATUSES;
    readonly positionLabels = CREW_POSITION_LABELS;
    readonly statusLabels = CREW_STATUS_LABELS;
    readonly statusBadgeClasses = CREW_STATUS_BADGE_CLASSES;

    readonly isAdmin = computed(() => this.authService.currentUser()?.role === EUserRole.ADMIN);
    readonly isCreating = signal(false);

    readonly hasFilters = computed(() => !!this.search() || this.position() !== null || this.status() !== null);

    readonly crewResource = rxResource({
        params: () => ({
            page: this.page(),
            limit: PAGE_SIZE,
            search: this.search(),
            position: this.position(),
            status: this.status(),
            sortBy: this.sortBy(),
            order: this.order(),
        }),
        stream: ({ params }) => this.crewService.getAll(params),
    });

    private readonly crewPage = computed(() => this.crewResource.hasValue() ? this.crewResource.value() : undefined);

    readonly members = computed(() => this.crewPage()?.items ?? []);
    readonly total = computed(() => this.crewPage()?.meta.total);
    readonly totalPages = computed(() => this.crewPage()?.meta.totalPages ?? 1);
    readonly pages = computed(() => pageWindow(this.page(), this.totalPages()));

    constructor() {
        effect(() => {
            const totalPages = this.totalPages();
            if (this.crewResource.hasValue() && this.page() > totalPages) {
                this.navigate({ page: totalPages === 1 ? null : totalPages }, true);
            }
        });
    }

    licenseState(member: CrewMember): LicenseState | null {
        if (!member.licenseExpiresAt) {
            return null;
        }
        const expiresAt = new Date(member.licenseExpiresAt).getTime();
        const now = Date.now();
        if (expiresAt < now) {
            return 'expired';
        }
        return expiresAt - now <= LICENSE_WARNING_DAYS * 86_400_000 ? 'expiring' : 'valid';
    }

    onCreated(): void {
        this.isCreating.set(false);
        this.crewResource.reload();
    }

    onSearch(search: string): void {
        if (search === this.search()) {
            return;
        }
        this.navigate({ search: search || null, page: null }, true);
    }

    onPositionChange(value: string): void {
        this.navigate({ position: value || null, page: null });
    }

    onStatusChange(value: string): void {
        this.navigate({ status: value || null, page: null });
    }

    clearFilters(): void {
        this.navigate({ search: null, position: null, status: null, page: null });
    }

    sort(field: CrewSortBy): void {
        const order: SortOrder = field === this.sortBy() && this.order() === 'asc' ? 'desc' : 'asc';
        this.navigate({
            sortBy: field === DEFAULT_SORT_BY ? null : field,
            order: order === DEFAULT_ORDER ? null : order,
            page: null,
        });
    }

    ariaSort(field: CrewSortBy): string | null {
        if (field !== this.sortBy()) {
            return null;
        }
        return this.order() === 'asc' ? 'ascending' : 'descending';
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
