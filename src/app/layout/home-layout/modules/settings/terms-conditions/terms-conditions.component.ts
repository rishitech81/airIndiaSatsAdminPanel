import { Component, Inject, Optional } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';
import { Editor } from 'ngx-editor';
import { SettingsService } from '../../../../../core/services/settings.service';
import { MatIconModule } from '@angular/material/icon';
import { NgIf, NgTemplateOutlet, TitleCasePipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute } from '@angular/router';
import * as Global from '../../../../../global';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-terms-conditions',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgxEditorModule,
    MatIconModule,
    NgIf,
    MatDialogModule,
    TitleCasePipe,
    NgTemplateOutlet
  ],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.scss',
})
export class TermsConditionsComponent {
  Global = Global;
  formGroup!: FormGroup;
  editInfo: boolean = false;
  editor!: Editor;
  constructor(
    private settingService: SettingsService,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<TermsConditionsComponent>
  ) {}
  ngOnInit(): void {
    this.editor = new Editor();
    this.formGroup = this.fb.group({
      page_type: [null, Validators.required],
      title: [null, Validators.required],
      content: ['', Validators.required],
      page_id: [null],
    });
    this.route.data.subscribe((res: any) => {
      this.formGroup.patchValue({
        page_type: res?.page_type ?? null,
      });
    });
    this.checkPermission();
    if (this.formGroup.value.page_type) {
      this.fetchCMSData();
    }
    if (this.dialogData?.temp_id) {
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    }
  }

  fetchCMSData() {
    let params = new URLSearchParams();
    params.set('page_type', this.formGroup.value.page_type);
    this.settingService.pageDetails(params).subscribe({
      next: (res: any) => {
        this.formGroup.patchValue({
          content: res?.page_content ?? '',
          page_type: res?.page_type ?? null,
          page_id: res?.page_id ?? null,
          title: res?.page_title ?? null,
        });
      },
    });
  }
  updateData() {
    if (this.editInfo) {
      this.formGroup.markAllAsTouched();
      if (this.formGroup.valid) {
        this.onSubmit();
      }
    } else {
      this.editInfo = !this.editInfo;
    }
  }
  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (!formData.page_id) {
        delete formData.page_id;
      }

      this.settingService.updatePageDetails(formData).subscribe({
        next: (res: any) => {
          this.editInfo = !this.editInfo;
          this.fetchCMSData();
          this.toastr.success(` ${res.message} `);
          this.formGroup.enable();
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
  }
  permissions: any = [];
  checkPermission() {
    this.settingService
      .checkPermission({ sec: 'setting', sub_sec: 'static_page' })
      .subscribe({
        next: (res: any) => {
          const { sub_section_name } = res?.results[0];
          const { permissions } = sub_section_name[0];
          this.permissions = permissions;
        },
      });
  }
  ngOnDestroy(): void {
    this.editor.destroy();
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
  patchValue(res: any) {
    this.formGroup.patchValue({
      content: res?.page_content ?? '',
      page_type: res?.page_type ?? null,
      page_id: res?.page_id ?? null,
      title: res?.page_title ?? null,
    });
  }
}
