import { Component, Inject } from '@angular/core';
import * as Global from '../../../../../../global';
import { NgIf, TitleCasePipe } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialog,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../../../../../../core/services/settings.service';
import { NewFaqCategoryComponent } from '../../faqs/faqs-category/new-faq-category/new-faq-category.component';
import { ApproveContentComponent } from '../../../content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-new-contact-purpose',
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
  templateUrl: './new-contact-purpose.component.html',
  styleUrl: './new-contact-purpose.component.scss',
})
export class NewContactPurposeComponent {
  Global = Global;
  formGroup!: FormGroup;
  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private settingService: SettingsService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<NewFaqCategoryComponent>,
    private dialog: MatDialog
  ) {
    this.formGroup = this.fb.group({
      name: [null, Validators.compose([Validators.required])],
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
      this.settingService.submitContactPurpose(formData).subscribe({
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
      name: res?.name ?? null,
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
