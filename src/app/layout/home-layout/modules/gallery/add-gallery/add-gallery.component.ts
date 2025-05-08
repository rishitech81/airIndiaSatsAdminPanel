import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../../../../../core/services/settings.service';
import * as Global from '../../../../../global';
import { NgIf, TitleCasePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MenuComponent } from '../../../includes/menu/menu.component';
import { PageService } from '../../../../../core/services/page.service';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-add-gallery',
  imports: [
    NgIf,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MenuComponent,
    TitleCasePipe
  ],
  templateUrl: './add-gallery.component.html',
  styleUrls: ['./add-gallery.component.css'],
})
export class AddGalleryComponent implements OnInit {
  Global = Global;
  formGroup!: FormGroup;
  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private pageService: PageService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<AddGalleryComponent>,
    private dialog: MatDialog
  ) {
    this.formGroup = this.fb.group({
      title: [null, Validators.compose([Validators.required])],
      status: ['active', Validators.compose([Validators.required])],
      file: [null, Validators.required],
      file_preview: [null],
    });
    if (this.data?.id) {
      this.patchValue(this.data);
    }
    if (this.data?.temp_id) {
      this.patchValue(this.data);
      this.formGroup.disable();
    }
  }
  ngOnInit(): void {}
  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (this.data?.id) {
        formData.id = this.data?.id;
      }
      delete formData.file_preview;
      if (!formData?.file) {
        delete formData.file;
      }
      this.pageService.addMedia(formData).subscribe({
        next: (res: any) => {
          this.dialogRef.close(res);
          this.toastr.success(` ${res.message}`);
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
  }
  patchValue(res: any) {
    this.formGroup.patchValue({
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
