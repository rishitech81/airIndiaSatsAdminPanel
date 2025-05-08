import { Component, Inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import * as Global from '../../../../../../../global';
import { NgIf, TitleCasePipe } from '@angular/common';
import { SettingsService } from '../../../../../../../core/services/settings.service';
import { MatSelectModule } from '@angular/material/select';
import { ApproveContentComponent } from 'app/layout/home-layout/modules/content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-new-certificate',
  imports: [
    NgIf,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    TitleCasePipe
  ],
  templateUrl: './new-certificate.component.html',
  styleUrl: './new-certificate.component.scss',
})
export class NewCertificateComponent {
  Global = Global;
  formGroup!: FormGroup;
  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private settingService: SettingsService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<NewCertificateComponent>,
    private dialog: MatDialog
  ) {
    this.formGroup = this.fb.group({
      certificate_name: [null, Validators.compose([Validators.required])],
      status: ['active', Validators.compose([Validators.required])],
    });
    if (data?.id) {
      this.patchValue(data);
    }
    if (data?.temp_id) {
      this.patchValue(data);
      this.formGroup.disable();
    }
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (this.data?.id) {
        formData.id = this.data?.id;
      }
      this.settingService.submitCredentialCertificate(formData).subscribe({
        next: (res: any) => {
          this.dialogRef.close(res);
          this.toastr.success(` ${res.message} `);
          this.formGroup.enable();
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
  }
  patchValue(res: any) {
    this.formGroup.patchValue({
      certificate_name: res?.certificate_name ?? null,
      status: res?.status ?? 'active',
    });
  }
  approveContent(content_status: string) {
    this.dialog
      .open(ApproveContentComponent, {
        data: { content_status, ...this.data?.request_details },
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .subscribe((res: any) => {
        if (res) {
          this.dialogRef.close(res);
        }
      });
  }
}
