import { Component, Inject, Optional } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { MasterService } from '../../../../core/services/master.service';
import { ToastrService } from 'ngx-toastr';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Validators } from 'ngx-editor';
import { CommonModule, NgIf } from '@angular/common';
import {
  MatDialogModule,
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApproveContentComponent } from '../../modules/content-approvals/approve-content/approve-content.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-home-media-info-card',
  imports: [
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgIf,
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './home-media-info-card.component.html',
  styleUrl: './home-media-info-card.component.scss',
})
export class HomeMediaInfoCardComponent {
  awardCertificateList: any = [];
  formGroup!: FormGroup;
  awardList: any = [];
  confirmationMessage: string = '';

  constructor(
    private toastr: ToastrService,
    private master: MasterService,
    private fb: FormBuilder,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<HomeMediaInfoCardComponent>
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      heading_text_1: [null, Validators.required],
      heading_text_2: [null, Validators.required],
      certificate: [null, Validators.required],
      awards: [null],
      previous_awards: [null],
    });
  }

  ngOnInit(): void {
    if (this.dialogData) {
      this.patchValue(this.dialogData.changes_data);
      this.formGroup.disable();
    } else {
      this.getAwardCertificateList();
    }
    this.getAwardList();
  }
  onAwardsChange(selectedItems: any[]) {
    if (selectedItems?.length > 3) {
      this.formGroup.patchValue({ awards: selectedItems });
      this.toastr.error('You can only select up to 3 items.', '', {
        timeOut: 1000, // Display for 1 seconds
      });
      this.getAwardCertificateList();
      this.confirmationMessage = 'You can only select up to 3 items.';
    } else {
      this.confirmationMessage = '';
    }
  }

  getAwardList() {
    //getAwardList(params: any)
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getAwardList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.awardList = res?.results;
        },
        (err) => {
          // this.loading = LoadingState.Ready;
        }
      );
  }
  getAwardCertificateList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getAwardCertificateList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.patchValue(res);
        },
        (err) => {
          this.toastr.error(err.error.msg, '', {
            timeOut: 1000,
          });
          // this.loading = LoadingState.Ready;
        }
      );
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();

    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (!formData?.id) {
        delete formData?.id;
      }
      delete formData?.previous_awards;
      this.master
        .addAwardCertificate(formData)
        .pipe()
        .subscribe(
          (res: any) => {
            this.toastr.success(res?.message, '', {
              timeOut: 1000, // Display for 1 seconds
            });
            this.getAwardCertificateList();
            this.formGroup.enable();
          },
          (err) => {
            this.formGroup.enable();

            // this.loading = LoadingState.Ready;
          }
        );
    }
  }
  patchValue(res: any) {
    let awd: any = Array.isArray(res?.award_list)
      ? res.award_list.map((item: any) => item.id)
      : [];
    if (this.dialogData) {
      let previous_awards: any = Array.isArray(
        this.dialogData.previous_data?.award_list
      )
        ? this.dialogData.previous_data.award_list.map(
            (item: any) => item.id
          )
        : [];
      this.formGroup.patchValue({
        previous_awards: previous_awards,
      });
    }
    this.awardCertificateList = res?.award_list;
    this.formGroup.patchValue({
      heading_text_1: res.heading_text_1,
      heading_text_2: res.heading_text_2,
      certificate: res.certificate,
      awards: awd,
      id: res?.setting_id,
    });
  }
  approveContent(content_status: string) {
    this.dialog
      .open(ApproveContentComponent, {
        data: { content_status, ...this.dialogData?.request_details },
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
