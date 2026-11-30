import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IsActiveMatchOptions, NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { EUserRole } from '../../core/auth/user.enum';

interface SubMenuItem {
    title: string;
    icon: string;
    route: string;
}

interface MenuItem {
    route: string;
    title: string;
    imageUrl: string;
    roles: EUserRole[];
    children?: SubMenuItem[];
}

const menu: MenuItem[] =[
        {
            route: 'usuarios', title: 'Usuarios', imageUrl: 'assets/img/users.png',
            roles: [EUserRole.ADMIN]
        },
        {
            route: 'flota', title: 'Flota', imageUrl: 'assets/img/bus.png',
            roles: [EUserRole.ADMIN],
            children: [
                { route: 'flota/buses', title: 'Buses', icon: 'M6 17V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11M6 17h12M6 17v2m12-2v2M6 11h12' },
                { route: 'flota/buses/disponibles', title: 'Disponibles', icon: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 15l2 2 4-4' },
                { route: 'flota/asientos', title: 'Asientos', icon: 'M7 4v9h10M7 13l-1 7M17 13v7M10 9h7' },
                { route: 'flota/buses/historial', title: 'Historial', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3' },
                { route: 'flota/mantenimientos', title: 'Mantenimiento', icon: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z' },
                { route: 'flota/mantenimientos/costos', title: 'Costos', icon: 'M12 3v18M16.5 7.5C16.5 5.6 14.5 5 12 5S7.5 6 7.5 8.3 9.5 11.2 12 12s4.5 1.7 4.5 3.9S14.5 19 12 19s-4.5-.8-4.5-2.7' },
            ]
        },
        {
            route: 'red', title: 'Red y horario', imageUrl: 'assets/img/red.svg',
            roles: [EUserRole.ADMIN, EUserRole.OPERATOR],
            children: [
                { route: 'red/terminales', title: 'Terminales', icon: 'M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6' },
                { route: 'red/rutas', title: 'Rutas', icon: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8' },
                { route: 'red/frecuencias', title: 'Frecuencias', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2' },
            ]
        },
        {
            route: 'viajes', title: 'Viajes', imageUrl: 'assets/img/viaje.png',
            roles: [EUserRole.ADMIN, EUserRole.OPERATOR],
            children: [
                { route: 'viajes', title: 'Viajes', icon: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z' },
                { route: 'viajes/tripulacion', title: 'Tripulación', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8' },
                { route: 'viajes/rotaciones', title: 'Rotaciones', icon: 'M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2M18 2v4h-4M6 22v-4h4' },
            ]
        },
        {
            route: 'mis-viajes', title: 'Mis viajes', imageUrl: 'assets/img/viaje.png',
            roles: [EUserRole.DRIVER]
        },
    ]

@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, RouterLinkActive]
})
export class SidebarComponent {
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    // "Buses" no debe quedar activo dentro de "Buses > Historial"; los filtros (?page=...) no cuentan.
    readonly exactPath: IsActiveMatchOptions = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' };

    readonly currentUser = this.authService.currentUser;
    readonly role = computed(() => this.currentUser()?.role);

    private readonly currentUrl = toSignal(
        this.router.events.pipe(
            filter(event => event instanceof NavigationEnd),
            map(event => event.urlAfterRedirects),
        ),
        { initialValue: this.router.url },
    );

    private readonly expandedGroups = signal(new Set<string>(
        menu.filter(item => item.children && this.isInSection(item.route)).map(item => item.route)
    ));

     protected readonly items = computed(() => {
        const role = this.role();
        return role ? this.filterMenu(menu, role) : [];
    });

    filterMenu(items: MenuItem[], role: EUserRole): MenuItem[] {
        return items.filter( i => !i.roles || i.roles.includes(this.role()!))
    }

    isExpanded(item: MenuItem): boolean {
        return this.expandedGroups().has(item.route);
    }

    isGroupActive(item: MenuItem): boolean {
        return this.isInSection(item.route);
    }

    toggleGroup(item: MenuItem): void {
        this.expandedGroups.update(groups => {
            const next = new Set(groups);
            next.has(item.route) ? next.delete(item.route) : next.add(item.route);
            return next;
        });
    }

    logout(): void {
        this.authService.logout();
        this.router.navigateByUrl('/login');
    }

    private isInSection(route: string): boolean {
        return this.currentUrl().startsWith(`/${route}`);
    }
}
