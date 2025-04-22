import { Component, Inject, Optional } from '@angular/core';
import { ThumbnailComponent } from '../thumbnail/thumbnail.component';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';
import { Editor } from 'ngx-editor';
import { MenuComponent } from '../menu/menu.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatButtonModule, MatIconButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { MasterService } from '../../../../core/services/master.service';
import { ToastrService } from 'ngx-toastr';
import * as Global from '../../../../global';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApproveContentComponent } from '../../modules/content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-home-more-sats-info',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgxEditorModule,
    MenuComponent,
    //MatIcon,MatMenu,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    NgFor,
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './home-more-sats-info.component.html',
  styleUrl: './home-more-sats-info.component.scss',
})
export class HomeMoreSatsInfoComponent {
  Global = Global;
  formGroup: FormGroup;
  selectedImage: File | null = null; // For selected image
  satsList: any = [];
  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private master: MasterService,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<HomeMoreSatsInfoComponent>
  ) {
    this.formGroup = this.fb.group({
      title: [''],
      description: [''],
      detail_link: [''],
      files: this.fb.array([]), // FormArray for files
      setting_id: [null],
    });
  }

  get files(): FormArray {
    return this.formGroup.get('files') as FormArray;
  }

  selectFiles(event: any) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      Array.from(target.files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (file?.type.startsWith('image/')) {
            this.files.push(
              this.newItem({ preview_path: reader.result, file: file })
            );
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }

  newItem(item: any = null) {
    return this.fb.group({
      preview_path: [item?.preview_path ?? null],
      file: [item?.file ?? null], // Store the actual file,
      id: [item?.id ?? null],
    });
  }

  ngOnInit(): void {
    if (this.dialogData) {
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    } else {
      this.getMoreSatsListData();
    }
  }

  getMoreSatsListData(data?: any) {
    let params: URLSearchParams = new URLSearchParams();
    this.files.clear();
    this.master.getMoreSatsList(params).subscribe(
      (res: any) => {
        this.patchValue(res);
      },
      (err) => {
        this.toastr.error(err.error.msg, '', { timeOut: 1000 });
      }
    );
  }
  filePatch(data: any) {
    data.forEach((element: any) => {
      this.files.push(
        this.newItem({
          preview_path: Global.BACKEND_URL + element.file_path,
          file: null,
          id: element.id,
        })
      );
    });
  }
  patchValue(res: any) {
    this.files.clear();
    this.satsList = res;
    let id: any = res?.images.map((item: any) => item.id);

    this.formGroup.patchValue({
      title: res.title,
      description: res.description,
      detail_link: res.detail_link,
      setting_id: res?.setting_id,
      id: id,
    });
    if (res.images.length) {
      this.filePatch(res?.images);
    }
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();

    if (this.formGroup.valid) {
      this.formGroup.disable(); // Disable the form to prevent multiple submissions
      const formData = new FormData();

      // Append form controls to FormData
      formData.append('title', this.formGroup.value.title);
      formData.append('description', this.formGroup.value.description);
      formData.append('detail_link', this.formGroup.value.detail_link);
      formData.append('id', this.formGroup.value.setting_id);

      // Append each file in the FormArray to FormData
      this.files.controls.forEach((control, index) => {
        const file: File = control.get('file')?.value; // Get the actual file
        if (file) {
          formData.append(`files`, file); // Append file with a unique key
        }
      });

      this.master.saveMoreSatsData(formData).subscribe({
        next: (response) => {
          this.toastr.success(response?.message, '', { timeOut: 1000 });
          this.getMoreSatsListData();
          this.formGroup.enable();
        },
        error: (error) => {
          this.formGroup.enable();
        },
        complete: () => {
          this.formGroup.enable(); // Re-enable the form after the request completes
        },
      });
    }
  }

  deleteItem(data?: any) {
    if (data?.item?.id) {
      const deletePayload = {
        id: data?.item.id,
        setting_id: this.satsList.setting_id,
      };

      this.master.deleteMoreSatsData(deletePayload).subscribe(
        (response) => {
          this.getMoreSatsListData();
          this.formGroup.enable();
        },
        (error) => {
          //  console.error('Error deleting item:', error);
          this.formGroup.enable();
        }
      );
    } else {
      this.files.removeAt(data?.i);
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
