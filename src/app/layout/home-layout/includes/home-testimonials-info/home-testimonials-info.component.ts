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
  selector: 'app-home-testimonials-info',
  imports: [
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    NgIf,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './home-testimonials-info.component.html',
  styleUrl: './home-testimonials-info.component.scss',
})
export class HomeTestimonialsInfoComponent {
  formGroup!: FormGroup;
  newsList: any = [];
  client_teleList: any[] = [];

  testimonialsList: any[] = [];
  confirmationMessage: string = '';
  msg: string = '';
  maxLength1: number = 40;
  maxLength2: number = 500;
  isSubmitted: boolean = false; // Flag to track form submission

  constructor(
    private toastr: ToastrService,
    private master: MasterService,
    private fb: FormBuilder,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<HomeTestimonialsInfoComponent>
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      title: ['', [Validators.required, Validators.maxLength(this.maxLength1)]],
      description: [
        '',
        [Validators.required, Validators.maxLength(this.maxLength2)],
      ],
      news: [null],
      previous_news: [null],
      client_tele: [null],
      previous_client_tele: [null],
    });
  }

  get title() {
    return this.formGroup.get('title');
  }
  get description() {
    return this.formGroup.get('description');
  }

  ngOnInit(): void {
    if (this.dialogData) {
      let previous_news: any = Array.isArray(this.dialogData?.previous_data?.news)
        ? this.dialogData.previous_data.news.map((item: any) => item.id)
        : [];

      let previous_client_tele: any = Array.isArray(
        this.dialogData?.previous_data?.client_tele
      )
        ? this.dialogData.previous_data.client_tele.map((item: any) => item.id)
        : [];

      this.formGroup.patchValue({
        previous_news: previous_news,
        previous_client_tele: previous_client_tele,
      });
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    } else {
      this.getTestimonialsList();
    }
    this.getNewsList();
    this.getClientList();
  }

  onNewsChange(selectedItems: any[]) {
    if (selectedItems?.length > 3) {
      selectedItems.pop();
      let news: any = Array.isArray(selectedItems)
        ? selectedItems.map((item: any) => item.id)
        : [];
      this.formGroup.patchValue({ news: news });
      this.confirmationMessage = 'You can only select up to 3 items.';
    } else {
      this.confirmationMessage = '';
    }
  }

  onClientChange(selectedClients: any[]) {
    if (selectedClients.length > 4) {
      selectedClients.pop();
      let client_tele: any = Array.isArray(selectedClients)
        ? selectedClients.map((item: any) => item.id)
        : [];
      this.formGroup.patchValue({ client_tele: client_tele });
      this.toastr.error('You can only select up to 4 clients.', '', {
        timeOut: 10000,
      });
      // Set the confirmation message
      // this.msg = 'You can only select up to 3 clients.';

      // // Clear the confirmation message after 10 seconds
      // setTimeout(() => {
      //   this.msg = '';
      // }, 10000); // 10000 milliseconds = 10 seconds
      // this.getTestimonialsList();
    } else {
      this.msg = '';
    }
  }
  getTestimonialsList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getTestimonialsList(params)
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

  getNewsList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getNewsList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.newsList = res?.results;
        },
        (err) => {
          this.toastr.error(err.error.msg, '', {
            timeOut: 1000,
          });
          // this.loading = LoadingState.Ready;
        }
      );
  }

  getClientList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getClientList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.client_teleList = res.results;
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
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      if (!formData?.id) {
        delete formData?.id;
      }
      delete formData.previous_news;
      delete formData.previous_client_tele;
      
      this.master.saveTestimonials(formData).subscribe(
        (res: any) => {
          this.toastr.success(res?.message, '', {
            timeOut: 1000, // Display for 1 seconds
          });
          this.confirmationMessage = '';
          this.getTestimonialsList();
          this.formGroup.enable();
        },
        (err) => {
          this.formGroup.enable();
          // this.toastr.error(err.error.msg, '', {
          //   timeOut: 1000,
          // });
          // this.loading = LoadingState.Ready;
        }
      );
    }
  }
  patchValue(res: any) {
    let news: any = Array.isArray(res?.news)
      ? res.news.map((item: any) => item.id)
      : [];

    let client_tele: any = Array.isArray(res?.client_tele)
      ? res.client_tele.map((item: any) => item.id)
      : [];

    this.testimonialsList = res;
    this.formGroup.patchValue({
      title: res.title,
      description: res.description,
      news: news,
      client_tele: client_tele,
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
