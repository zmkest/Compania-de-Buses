import { Component, ChangeDetectionStrategy, computed, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { CREW_POSITIONS, CREW_POSITION_LABELS, CreateCrewMemberDto, ECrewPosition } from '../crew.dto';
import { CrewService } from '../crew.service';
import { UserService } from '../../../identity/users/user.service';
import { NotificationService } from '../../../../core/notifications/notification.service';
import { AppError } from '../../../../core/errors/app-error';
import { toDateInput } from '../../../../shared/utils/date-util';

@Component({
    selector: 'app-crew-form',
    templateUrl: './crew-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule]
})
export class CrewFormComponent {
    private readonly formBuilder = inject(FormBuilder);
    private readonly crewService = inject(CrewService);
    private readonly userService = inject(UserService);
    private readonly notification = inject(NotificationService);

    readonly created = output();
    readonly cancelled = output<void>();

    readonly positions = CREW_POSITIONS;
    readonly positionLabels = CREW_POSITION_LABELS;
    readonly today = toDateInput(new Date());

    readonly errorMessages = signal<string[]>([]);
    readonly isSubmitting = signal(false);

    readonly form = this.formBuilder.nonNullable.group({
        document: ['', [Validators.required, Validators.maxLength(20)]],
        name: ['', [Validators.required, Validators.minLength(2)]],
        position: [ECrewPosition.DRIVER, Validators.required],
        licenseNumber: [''],
        licenseExpiresAt: [''],
        userId: [''],
    });

    private readonly position = toSignal(this.form.controls.position.valueChanges, { initialValue: this.form.controls.position.value });
    readonly isDriver = computed(() => this.position() === ECrewPosition.DRIVER);

    readonly driversResource = rxResource({
        stream: () => this.userService.getActiveDrivers(),
    });

    readonly drivers = computed(() => this.driversResource.hasValue() ? this.driversResource.value() : []);

    submit(): void {
        if (this.form.invalid || this.isSubmitting()) {
            this.form.markAllAsTouched();
            return;
        }

        const { document, name, position, licenseNumber, licenseExpiresAt, userId } = this.form.getRawValue();
        const data: CreateCrewMemberDto = { document: document.trim(), name: name.trim(), position };
        if (licenseNumber.trim()) {
            data.licenseNumber = licenseNumber.trim();
        }
        if (licenseExpiresAt) {
            data.licenseExpiresAt = licenseExpiresAt;
        }
        if (position === ECrewPosition.DRIVER && userId) {
            data.userId = Number(userId);
        }

        this.isSubmitting.set(true);
        this.errorMessages.set([]);

        this.crewService.create(data).subscribe({
            next: () => {
                this.isSubmitting.set(false);
                this.notification.success(`Tripulante ${data.name} registrado.`);
                this.created.emit();
            },
            error: (err: AppError) => {
                this.isSubmitting.set(false);
                this.errorMessages.set(err.fieldErrors?.length ? err.fieldErrors : [err.message]);
            },
        });
    }
}
