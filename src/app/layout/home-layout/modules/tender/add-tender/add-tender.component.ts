import { Component, Inject, OnInit, Optional } from '@angular/core';
import { MenuComponent } from '../../../includes/menu/menu.component';
import { DatePipe, NgFor, NgIf, NgTemplateOutlet, TitleCasePipe } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  FormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialog,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../../core/services/auth.service';
import { HttpService } from '../../../../../core/services/http.service';
import { AddAwardsComponent } from '../../awards/add-awards/add-awards.component';
import * as Global from '../../../../../global';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatRadioModule } from '@angular/material/radio';
import { PageService } from '../../../../../core/services/page.service';
import moment from 'moment';
import { AddCareerManagementComponent } from '../../career-management/add-career-management/add-career-management.component';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';
@Component({
  selector: 'app-add-tender',
  templateUrl: './add-tender.component.html',
  styleUrls: ['./add-tender.component.scss'],
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    NgIf,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MenuComponent,
    MatRadioModule,
    NgFor,
    TitleCasePipe,
    NgTemplateOutlet,
    DatePipe
  ],
})
export class AddTenderComponent implements OnInit {
  Global = Global;

  formGroup: FormGroup;

  data: any = null;
  category_list: any = [];
  id: any = null;
  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private pageService: PageService,
    private router: Router,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<AddTenderComponent>
  ) {
    this.id = this.route.snapshot.params['id'];
    this.formGroup = this.fb.group({
      tender_category_id: [null, Validators.required],
      tender_name: [null, Validators.required],
      tender_no: [null, Validators.required],
      description: [null, Validators.required],
      start_at: [null, Validators.required],
      end_at: [null, Validators.required],
      corrigendum_tender: ['yes', Validators.required],
      tender_status: ['open', Validators.required],
      status: ['active', Validators.required],
      corrigendum_start_at: [null],
      corrigendum_end_at: [null],
      file: [null, Validators.required], // Form control for the image
      file_preview: [null], // Form control for the image
      file_co: [null],
      file_co_preview: [null],
    });
    if (this.id) {
      this.formGroup.get('file')?.clearValidators();
      this.formGroup.get('file')?.updateValueAndValidity();
    }
  }
  allowedTypes = [
    'application/pdf', // PDF
    'application/msword', // DOC
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
    'application/zip', // ZIP
  ];
  ngOnInit(): void {
    this.tenderCategoryList();
    if (this.id) {
      this.tenderDetails();
    }
    if (this.dialogData?.temp_id) {
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    }
  }

  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();

      if (this.data?.id) {
        formData.id = this.data.id;
        formData.is_fdel = 'n';
        formData.is_fco_del = 'n';
      }
      if (formData.corrigendum_tender == 'no') {
        formData.is_fco_del = 'y';
        formData.corrigendum_start_at = null;
        formData.corrigendum_end_at = null;
      }
      delete formData.file_preview;
      if (!formData?.file) {
        delete formData.file;
      }
      delete formData.file_co_preview;
      if (!formData?.file_co) {
        delete formData.file_co;
      }
      if (formData.start_at) {
        formData.start_at = moment(formData.start_at).format('YYYY-MM-DD');
      }
      if (formData.end_at) {
        formData.end_at = moment(formData.end_at).format('YYYY-MM-DD');
      }
      if (formData.corrigendum_start_at) {
        formData.corrigendum_start_at = moment(
          formData.corrigendum_start_at
        ).format('YYYY-MM-DD');
      }
      if (formData.corrigendum_end_at) {
        formData.corrigendum_end_at = moment(
          formData.corrigendum_end_at
        ).format('YYYY-MM-DD');
      }
      this.pageService.submitTender(formData).subscribe({
        next: (res: any) => {
          this.toastr.success(`${res.message}`);
          this.router.navigateByUrl('/tender');
          this.formGroup.enable();
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
  }
  tenderCategoryList() {
    this.pageService.tenderCategoryList().subscribe({
      next: (res: any) => {
        const { results, limit, page, total_pages, total_records } = res;
        this.category_list = results ?? [];
        // this.paginationOption = { limit, page, total_pages, total_records };
      },
      error: (err) => {},
    });
  }
  tenderDetails() {
    this.pageService.tenderDetails(this.id).subscribe({
      next: (res: any) => {
        this.data = res;
        this.formGroup.patchValue(this.data);
        this.formGroup.patchValue({
          file_preview: this.data?.attachment
            ? Global.BACKEND_URL + this.data?.attachment
            : null,
          file_co_preview: this.data?.corrigendum_attachment
            ? Global.BACKEND_URL + this.data?.corrigendum_attachment
            : null,
        });
      },
      error: (err) => {},
    });
  }
  onCorrigendumTenderToogle() {
    if (this.formGroup.value.corrigendum_tender == 'no') {
      this.formGroup.patchValue({
        is_fco_del: 'y',
        corrigendum_start_at: null,
        corrigendum_end_at: null,
      });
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
  patchValue(res: any) {
    this.formGroup.patchValue({
      tender_category_id: res?.tender_category_id ?? null,
      tender_name: res?.tender_name ?? null,
      tender_no: res?.tender_no ?? null,
      description: res?.description ?? null,
      start_at: res?.start_at
        ? moment(res?.start_at).format('YYYY-MM-DD')
        : null,
      end_at: res?.end_at ? moment(res?.end_at).format('YYYY-MM-DD') : null,
      corrigendum_tender: res?.corrigendum_tender ?? 'yes',
      corrigendum_start_at: res?.corrigendum_start_at
        ? moment(res?.corrigendum_start_at).format('YYYY-MM-DD')
        : null,
      corrigendum_end_at: res?.corrigendum_end_at
        ? moment(res?.corrigendum_end_at).format('YYYY-MM-DD')
        : null,
      tender_status: res?.tender_status ?? 'open',
      status: res?.status ?? 'active',
      file_preview: res?.attachment
        ? Global.BACKEND_URL + res?.attachment
        : null,
      file_co_preview: res?.corrigendum_attachment
        ? Global.BACKEND_URL + res?.corrigendum_attachment
        : null,
    });
  }
}
