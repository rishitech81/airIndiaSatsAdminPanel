import { Component, Inject, Optional } from '@angular/core';
import { ThumbnailComponent } from '../thumbnail/thumbnail.component';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';
import { Editor } from 'ngx-editor';
import { MenuComponent } from '../menu/menu.component';
import { MatIconModule } from '@angular/material/icon';
import { NgSelectModule } from '@ng-select/ng-select';
import { MasterService } from '../../../../core/services/master.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule, NgIf } from '@angular/common';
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
@Component({
  selector: 'app-home-success-info-page',
  imports: [
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    NgxEditorModule,
    MatIconModule,
    NgIf,
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './home-success-info-page.component.html',
  styleUrl: './home-success-info-page.component.scss',
})
export class HomeSuccessInfoPageComponent {
  formGroup!: FormGroup;
  successStoryList: any = [];
  blogList: any = [];
  Global = Global;
  constructor(
    private fb: FormBuilder,
    private master: MasterService,
    private toastr: ToastrService,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<HomeSuccessInfoPageComponent>
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      blogs: [null],
      previous_blogs: [null],
    });
  }

  ngOnInit(): void {
    this.getBlogList();
    if (this.dialogData) {
      let blog = this.dialogData?.changes_data?.results.map((item: any) => {
        return item.id;
      });
      let previous_blogs = this.dialogData?.previous_data?.results.map(
        (item: any) => {
          return item.id;
        }
      );
      this.formGroup.patchValue({
        id: this.dialogData?.changes_data?.setting_id,
        blogs: blog,
        previous_blogs: previous_blogs,
      });
      this.formGroup.disable();
    } else {
      this.getSuccessStoryList();
    }
  }
  confirmationMessage: string = '';
  onBlogsChange(selectedItems: any[]) {
    if (selectedItems?.length > 3) {
      // selectedItems.pop();
      this.formGroup.patchValue({ blogs: selectedItems });
      this.confirmationMessage = 'You can only select up to 3 items.';
      setTimeout(() => {
        this.confirmationMessage = '';
      }, 10000); // 10000 milliseconds = 10 seconds
      this.getSuccessStoryList();
    } else {
      this.confirmationMessage = '';
    }
  }

  getSuccessStoryList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getSuccessStoryList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          let blog = res?.results.map((item: any) => {
            return item.id;
          });
          this.formGroup.patchValue({ id: res?.setting_id, blogs: blog });
        },
        (err) => {
          // this.loading = LoadingState.Ready;
        }
      );
  }
  getBlogList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getBlogList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.blogList = res?.results;
        },
        (err) => {
          // this.loading = LoadingState.Ready;
        }
      );
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();

    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (!formData.id) {
        delete formData.id;
      }
      delete formData.previous_blogs;
      this.master
        .addSuccessStory(formData)
        .pipe()
        .subscribe(
          (res: any) => {
            this.formGroup.enable();

            this.toastr.success(res?.message, '', {
              timeOut: 1000, // Display for 1 seconds
            });
            this.getSuccessStoryList();
          },
          (err) => {
            this.formGroup.enable();
          }
        );
    }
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
