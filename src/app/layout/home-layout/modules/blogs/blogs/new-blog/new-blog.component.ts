import { Component, Inject } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormsModule,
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
import { MatSelectModule } from '@angular/material/select';
import { DatePipe, NgFor, NgIf, TitleCasePipe } from '@angular/common';
import * as Global from '../../../../../../global';
import { SettingsService } from '../../../../../../core/services/settings.service';
import { MenuComponent } from '../../../../includes/menu/menu.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import moment from 'moment';
import { Editor, NgxEditorModule } from 'ngx-editor';
import { ApproveContentComponent } from '../../../content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-new-blog',
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    NgIf,
    MatDatepickerModule,
    MenuComponent,
    NgxEditorModule,
    TitleCasePipe,
    DatePipe,
  ],
  templateUrl: './new-blog.component.html',
  styleUrl: './new-blog.component.scss',
})
export class NewBlogComponent {
  Global = Global;
  formGroup!: FormGroup;
  toogleTextPassword: boolean = false;
  role_list: any = [];
  editor!: Editor;

  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private settingService: SettingsService,
    private dialogRef: MatDialogRef<NewBlogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog
  ) {
    this.editor = new Editor();

    this.formGroup = this.fb.group({
      short_description: [null, Validators.compose([Validators.required])],
      title: [null, Validators.compose([Validators.required])],
      description: ['', Validators.compose([Validators.required])],
      website_link: [null],
      published_at: [null, Validators.compose([Validators.required])],
      status: ['active', Validators.compose([Validators.required])],
      file: [null, Validators.compose([Validators.required])],
      file_preview: [null],
    });
    if (this.data?.id) {
      this.teamMemberDetails();
      this.formGroup.get('file')?.clearValidators();
      this.formGroup.get('file')?.updateValueAndValidity();
    }
    if (this.data?.temp_id) {
      const res = this.data?.changes_data
      this.formGroup.patchValue({
        title: res?.blog_title,
        short_description: res?.blog_short_description,
        description: res?.blog_description ?? '',
        website_link: res?.website_link,
        status: res?.status,
        published_at: res?.published_at,
        file_preview: res?.blog_images?.length
          ? Global.BACKEND_URL + res?.blog_images[0]?.file_path
          : null,
      });
      this.formGroup.disable();
    }
  }
  submitMember() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (this.data?.id) {
        formData.id = this.data?.id;
      }
      delete formData.file_preview;
      if (!formData.file) {
        delete formData.file;
      }
      if (formData.published_at) {
        formData.published_at = moment(formData.published_at).format(
          'YYYY-MM-DD'
        );
      }
      this.settingService.submitBlog(formData).subscribe({
        next: (res: any) => {
          this.toastr.success(res?.message);
          this.formGroup.enable();
          this.formGroup.reset();
          this.dialogRef.close(res);
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
  }

  teamMemberDetails() {
    this.settingService.blogDetails(this.data?.id).subscribe({
      next: (res: any) => {
        this.patchValue(res);
      },
      error: (err) => {},
    });
  }
  patchValue(res: any) {
    this.formGroup.patchValue({
      title: res?.blog_title,
      short_description: res?.blog_short_description,
      description: res?.blog_description ?? '',
      website_link: res?.website_link,
      status: res?.status,
      published_at: res?.published_at,
      file_preview: res?.blogImages?.length
        ? Global.BACKEND_URL + res?.blogImages[0]?.file_path
        : null,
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
        console.log(res);

        if (res) {
          this.dialogRef.close(res);
        }
      });
  }
}
