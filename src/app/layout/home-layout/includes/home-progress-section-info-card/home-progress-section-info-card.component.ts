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
import { CommonModule } from '@angular/common';
import * as Global from '../../../../global';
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
  selector: 'app-home-progress-section-info-card',
  imports: [
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './home-progress-section-info-card.component.html',
  styleUrl: './home-progress-section-info-card.component.scss',
})
export class HomeProgressSectionInfoCardComponent {
  Global = Global;
  progressList: any = [];
  galleryList: any = [];
  formGroup!: FormGroup;
  isSubmitted: boolean = false;
  constructor(
    private toastr: ToastrService,
    private master: MasterService,
    private fb: FormBuilder,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional()
    private dialogRef: MatDialogRef<HomeProgressSectionInfoCardComponent>
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      title: [null, Validators.required],
      description: [null, Validators.required],
      previous_gallery: [null],
      gallery: [null, Validators.required],
    });
  }
  get title() {
    return this.formGroup.get('title');
  }

  confirmationMessage: string = '';
  onGalleryChange(selectedItems: any[]) {
    if (selectedItems?.length > 2) {
      selectedItems.pop();
      this.formGroup.patchValue({ gallery: selectedItems });
      this.confirmationMessage = 'You can only select up to 2 items.';
      setTimeout(() => {
        this.confirmationMessage = '';
      }, 10000); // 10000 milliseconds = 10 seconds
      this.getProgressList();
    } else {
      this.confirmationMessage = '';
    }
  }

  ngOnInit(): void {
    this.getGalleryList();
    if (this.dialogData) {
      const previous_gallery = this.dialogData?.previous_data?.gallery.map(
        (item: any) => {
          return item.id;
        }
      );
      this.formGroup.patchValue({
        previous_gallery: previous_gallery,
      })
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    } else {
      this.getProgressList();
    }
  }
  getGalleryList(data?: any) {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getGalleryList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.galleryList = res?.results;
        },
        (err) => {
          this.toastr.error(err.error.msg, '', {
            timeOut: 1000,
          });
          // this.loading = LoadingState.Ready;
        }
      );
  }

  getProgressList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getProgressList(params)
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
    this.isSubmitted = true;
    if (this.formGroup.valid) {
      let formData = this.formGroup.getRawValue();
      if (!formData?.id) {
        delete formData?.id;
      }
      delete formData.previous_gallery;
      this.master
        .addProgress(formData)
        .pipe()
        .subscribe(
          (res: any) => {
            this.getProgressList();
            this.toastr.success(res?.message, '', {
              timeOut: 1000, // Display for 1 seconds
            });
          },
          (err) => {
            // this.loading = LoadingState.Ready;
          }
        );
    }
  }
  patchValue(res: any) {
    
    let glry: any = Array.isArray(res?.gallery)
      ? res.gallery.map((item: any) => item.id)
      : [];
    this.progressList = res?.progress_list;
    this.formGroup.patchValue({
      title: res.title,
      description: res.description,
      gallery: glry,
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
