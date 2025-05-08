import { NgIf, TitleCasePipe } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialog,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../../core/services/auth.service';
import { HttpService } from '../../../../../core/services/http.service';
import { AddClienteleComponent } from '../../clientele/add-clientele/add-clientele.component';
import { MenuComponent } from '../../../includes/menu/menu.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import * as Global from '../../../../../global';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-add-enquiry-management',
  templateUrl: './add-enquiry-management.component.html',
  styleUrls: ['./add-enquiry-management.component.css'],
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    NgIf,
    TitleCasePipe
  ],
})
export class AddEnquiryManagementComponent implements OnInit {
  editUrl: string = 'admin/inquiry/edit';
  Global = Global;
  formGroup!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private httpService: HttpService,
    public dialogRef: MatDialogRef<AddClienteleComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      remark: [ null, Validators.required],
      has_read: [null, Validators.required],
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
      // let formData = this.formGroup.getRawValue();
      // if (this.data?.id) {
      //   formData.id = this.data?.id;
      // }
      let apiUrl = this.httpService.post(this.editUrl, this.formGroup.value);

      apiUrl.subscribe({
        next: (response) => {
          this.toastr.success(response?.message, 'Success', {
            timeOut: 1000, // Display for 1 seconds
          });
          this.dialogRef.close(response);
        },
        error: (error) => {
          console.error('Upload failed', error);
          this.formGroup.enable();
        },
        complete: () => {
          this.formGroup.enable();
        },
      });
    }
  }
    patchValue(res: any) {
      this.formGroup.patchValue({
        id: res.id ?? null,
        remark: res?.remarks ?? null,
        has_read: res?.has_read ?? null,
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
