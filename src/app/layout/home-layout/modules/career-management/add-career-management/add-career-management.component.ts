import { NgIf, NgFor, TitleCasePipe, NgTemplateOutlet } from '@angular/common';
import { Component, Inject, OnInit, Optional } from '@angular/core';
import {
  FormsModule,
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { PageService } from '../../../../../core/services/page.service';
import * as Global from '../../../../../global';
import { MenuComponent } from '../../../includes/menu/menu.component';
import { Editor, NgxEditorModule } from 'ngx-editor';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { ApproveContentComponent } from '../../content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-add-career-management',
  imports: [
    MatIconModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    NgIf,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatRadioModule,
    NgFor,
    NgxEditorModule,
    MatDialogModule,
    TitleCasePipe,
    NgTemplateOutlet,
  ],
  templateUrl: './add-career-management.component.html',
  styleUrls: ['./add-career-management.component.css'],
})
export class AddCareerManagementComponent implements OnInit {
  Global = Global;

  formGroup: FormGroup;

  data: any = null;
  category_list: any = [];
  id: any = null;
  responsibilitiesEditor!: Editor;
  requirementsEditor!: Editor;
  constructor(
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private pageService: PageService,
    private router: Router,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<AddCareerManagementComponent>
  ) {
    this.responsibilitiesEditor = new Editor();
    this.requirementsEditor = new Editor();
    this.id = this.route.snapshot.params['id'];
    this.formGroup = this.fb.group({
      title: [null, Validators.required],
      job_no: [null, Validators.required],
      experience_level: [null, Validators.required],
      job_location: [null, Validators.required],
      job_type: [null, Validators.required],
      year_of_experience: [null, Validators.required],
      work_mode: [null, Validators.required],
      salary: [null, Validators.required],
      currency_name: ['INR'],
      is_salary_not_disclosed: ['no'],
      language_known: [null, Validators.required],
      no_of_vacancy: [null, Validators.required],
      responsibilities: ['', Validators.required],
      requirements: ['', Validators.required],
      is_urgently_needed: ['no', Validators.required],
      job_status: ['open', Validators.required],
      status: ['active', Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.id) {
      this.fetchCareerDetails();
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
        formData.id = this.data?.id;
      }
      this.pageService.submitCareer(formData).subscribe({
        next: (res: any) => {
          this.toastr.success(`${res.message}`);
          this.router.navigateByUrl('/career');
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
  fetchCareerDetails() {
    this.pageService.careerDetails(this.id).subscribe({
      next: (res: any) => {
        this.data = res;
        this.formGroup.patchValue(this.data);
      },
      error: (err) => {},
    });
  }
  closeModal() {
    this.router.navigateByUrl('/career');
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
      title: res?.title ?? null,
      job_no: res?.job_no ?? null,
      experience_level: res?.experience_level ?? null,
      job_location: res?.job_location ?? null,
      job_type: res?.job_type ?? null,
      year_of_experience: res?.year_of_experience ?? null,
      work_mode: res?.work_mode ?? null,
      salary: res?.salary ?? null,
      currency_name: res?.currency_name ?? 'INR',
      is_salary_not_disclosed: res?.is_salary_not_disclosed ?? 'no',
      language_known: res?.language_known ?? null,
      no_of_vacancy: res?.no_of_vacancy ?? null,
      responsibilities: res?.responsibilities ?? '',
      requirements: res?.requirements ?? '',
      is_urgently_needed: res?.is_urgently_needed ?? 'no',
      job_status: res?.job_status ?? 'open',
      status: res?.status ?? 'active',
    });
  }
}
