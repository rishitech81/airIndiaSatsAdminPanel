import { Component, Inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormArray,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialog,
} from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../../core/services/auth.service';
import { HttpService } from '../../../../../core/services/http.service';
import { NgFor, NgIf, TitleCasePipe, UpperCasePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MenuComponent } from '../../../includes/menu/menu.component';
import * as Global from 'app/global';
import moment from 'moment';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Editor, NgxEditorModule } from 'ngx-editor';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-add-new-services',
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    MenuComponent,
    NgIf,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    NgxEditorModule,
    TitleCasePipe,
    NgFor,
  ],
  templateUrl: './add-new-services.component.html',
  styleUrl: './add-new-services.component.scss',
})
export class AddNewServicesComponent {
  Global = Global;
  addUrl: string = 'admin/service/add';
  editUrl: string = 'admin/service/edit';
  editor!: Editor;
  why_editor!: Editor;
  formGroup!: FormGroup;
  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private httpService: HttpService,
    public dialogRef: MatDialogRef<AddNewServicesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog
  ) {
    this.editor = new Editor();
    this.why_editor = new Editor();
    this.formGroup = this.fb.group({
      name: [null, Validators.required],
      description: ['', Validators.required],
      caption_text: [null],
      status: [null, Validators.required],
      file: [null, Validators.required], // Form control for the image
      file_preview: [null], // Form control for the image
      why_caption: [null], // Form control for the image
      why_introduction: [null], // Form control for the image
      why_description: [null], // Form control for the image
      detail_file: [null], // Form control for the image
      detail_file_preview: [null], // Form control for the image
      why_file: [null], // Form control for the image
      why_file_preview: [null], // Form control for the image
      why_reason_list: this.fb.array([]), // Form control for the image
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
  newReason(item: any = {}) {
    return this.fb.group({
      title: [item?.title??null, Validators.required],
      description: [item?.description??null, Validators.required],
    });
  }
  get why_reason_list(): FormArray {
    return this.formGroup.get('why_reason_list') as FormArray;
  }
  addRow(index: number) {
    let formGroup = this.why_reason_list.at(index);
    // formGroup.markAllAsTouched();
    // if (formGroup.valid) {
    this.why_reason_list.push(this.newReason());
    // }
  }
  deleteRow(index: number) {
    this.why_reason_list.removeAt(index);
  }
  onSubmit() {
    // this.isSubmitted = true;
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();

      if (this.data?.id) {
        formData.id = this.data?.id;
      }
      delete formData.why_reason_list;
      delete formData.file_preview;
      if (!formData.file) {
        delete formData.file;
      }
      delete formData.why_file_preview;
      if (!formData.why_file) {
        delete formData.why_file;
      }
      delete formData.detail_file_preview;
      if (!formData.detail_file) {
        delete formData.detail_file;
      }
      let formatdata: FormData = new FormData();
      for (let key in formData) {
        formatdata.append(key, formData[key]);
      }
      // this.why_reason_list.value.forEach((value: any, index: number) => {
      //   formatdata.append(`why_reason_list[]`, JSON.stringify(value));
      //   // formatdata.append(
      //   //   `why_reason_list[${index}].description`,
      //   //   value?.description
      //   // );
      // });
      formatdata.append(`why_reason_list`, JSON.stringify(this.why_reason_list.value));

      let apiUrl = this.data
        ? this.httpService.post(this.editUrl, formatdata)
        : this.httpService.post(this.addUrl, formatdata);

      apiUrl.subscribe({
        next: (response) => {
          this.toastr.success(response?.message);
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
      name: res?.name ?? null,
      description: res?.description ?? '',
      caption_text: res?.caption_text ?? null,
      why_caption: res?.why_caption ?? null,
      why_introduction: res?.why_introduction ?? null,
      why_description: res?.why_description ?? null,
      status: res?.status ?? 'active',
      file_preview: res?.file_path ? Global.BACKEND_URL + res?.file_path : null,
      detail_file_preview: res?.detail_file_path ? Global.BACKEND_URL + res?.detail_file_path : null,
      why_file_preview: res?.why_file_path ? Global.BACKEND_URL + res?.why_file_path : null,
    });
    if (this.data?.temp_id && res?.why_reason_list) {
      res.why_reason_list = JSON.parse(res.why_reason_list);
    }
    this.why_reason_list.clear()
    if (res?.why_reason_list?.length) {
      res?.why_reason_list.forEach((element:any) => {
        this.why_reason_list.push(this.newReason(element))
      });
    }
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
