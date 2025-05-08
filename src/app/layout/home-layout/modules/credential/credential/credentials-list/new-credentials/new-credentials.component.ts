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
import { AuthService } from '../../../../../../../core/services/auth.service';
import { ThumbnailComponent } from '../../../../../includes/thumbnail/thumbnail.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import * as Global from '../../../../../../../global';
import { NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { SettingsService } from '../../../../../../../core/services/settings.service';
import { MenuComponent } from '../../../../../includes/menu/menu.component';
import { ApproveContentComponent } from 'app/layout/home-layout/modules/content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-new-credentials',
  imports: [
    NgIf,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    NgFor,
    MenuComponent,
    TitleCasePipe,
  ],
  templateUrl: './new-credentials.component.html',
  styleUrl: './new-credentials.component.scss',
})
export class NewCredentialsComponent {
  Global = Global;
  formGroup!: FormGroup;
  category_list: any[] = [];
  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private dialogRef: MatDialogRef<NewCredentialsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private settingService: SettingsService,
    private dialog: MatDialog
  ) {
    this.fetchFaqCategoryList();
    this.formGroup = this.fb.group({
      category_id: [data?.credential_category_id ?? null, Validators.required],
      title: [data?.title ?? null, Validators.required],
      file: [null, Validators.required],
      file_preview: [null],
      status: [data?.status ?? 'active', Validators.required],
    });
    if (data?.id) {
      this.patchValue(data);
  
    }
    if (data?.temp_id) {
      this.patchValue(data);
      this.formGroup.disable();
    }
  }
  fetchFaqCategoryList() {
    let params = new URLSearchParams();
    params.set('limit', '100');
    this.settingService.credentialsCategoryList(params).subscribe({
      next: (res: any) => {
        const { results, limit, page, total_pages, total_records } = res;
        this.category_list = results ?? [];
        // this.paginationOption = { limit, page, total_pages, total_records };
      },
      error: (err) => {},
    });
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      delete formData.file_preview;
      if (this.data?.id) {
        formData.id = this.data?.id;
      }
      if (!formData?.file) {
        delete formData.file;
      }
      this.settingService.submitCredential(formData).subscribe({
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
      category_id: res?.credential_category_id ?? null,
      title: res?.title ?? null,
      status: res?.status ?? 'active',
      file_preview: res?.file_path ? Global.BACKEND_URL + res?.file_path : null,
    });
    this.formGroup.get('file')?.clearValidators();
    this.formGroup.get('file')?.updateValueAndValidity();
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
