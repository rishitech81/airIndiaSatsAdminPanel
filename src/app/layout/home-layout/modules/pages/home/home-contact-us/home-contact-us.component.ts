import { NgIf, CommonModule } from '@angular/common';
import { Component, Inject, Optional } from '@angular/core';
import {
  FormsModule,
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { MasterService } from 'app/core/services/master.service';
import { HomeSection2LandingInfoCardComponent } from 'app/layout/home-layout/includes/home-section2-landing-info-card/home-section2-landing-info-card.component';
import { NgxEditorModule, Validators } from 'ngx-editor';
import { ToastrService } from 'ngx-toastr';
import { ApproveContentComponent } from '../../../content-approvals/approve-content/approve-content.component';

@Component({
  selector: 'app-home-contact-us',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgxEditorModule,
    // MenuComponent,
    //MatIcon,MatMenu,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    NgIf,
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './home-contact-us.component.html',
  styleUrl: './home-contact-us.component.scss',
})
export class HomeContactUsComponent {
  homeSec2Form: FormGroup;
  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  maxLength: number = 200; // Set your maximum character limit here
  maxLength2: number = 200;
  maxLength3: number = 400;
  isSubmitted: boolean = false;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private master: MasterService,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional()
    private dialogRef: MatDialogRef<HomeSection2LandingInfoCardComponent>
  ) {
    // this.imagePreview = data?.hero_sec_image_video
    this.homeSec2Form = this.fb.group({
      id:[null],
      heading_text_1: [
        '',
        [Validators.required, Validators.maxLength(this.maxLength)],
      ],
      heading_text_2: [
        '',
        [Validators.required, Validators.maxLength(this.maxLength2)],
      ]
    });
  }
  get heading_text_1() {
    return this.homeSec2Form.get('heading_text_1');
  }

  get heading_text_2() {
    return this.homeSec2Form.get('heading_text_2');
  }



  ngOnInit(): void {
    if (this.dialogData) {
      this.patchValue(this.dialogData.changes_data);
      this.homeSec2Form.disable();
    } else {
      this.getHomeContactUsData();
    }
  }



  getHomeContactUsData(data?: any) {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getHomeContactUsData(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.patchValue(res);
        },
        (err) => {
          // this.loading = LoadingState.Ready;
        }
      );
  }
  //   onReset() {
  //   this.imagePreview = null;
  //   this.homeSec2Form.reset();
  //   //this.getHomeContactUsData();
  //  }
  onSubmit() {
    this.isSubmitted = true;
    this.homeSec2Form.markAllAsTouched();

    if (this.homeSec2Form.valid) {
      this.homeSec2Form.disable(); // Disable the form to prevent multiple submissions
      let formData = this.homeSec2Form.getRawValue();
      if (!formData.id) {
        delete formData.id;
      }
      this.master.addHomeContactUsData(formData).subscribe({
        next: (response) => {
          this.toastr.success(response?.message, '', {
            timeOut: 1000, // Display for 1 seconds
          });
          this.homeSec2Form.enable(); // Re-enable the form after the request completes
          this.getHomeContactUsData();
        },
        error: (error) => {
          this.homeSec2Form.enable();
          this.getHomeContactUsData();
        },
      });
    }
  }

  deleteItem(item?: any) {
    this.imagePreview = null;
    this.homeSec2Form.patchValue({
      is_fdel: 'y',
    });
    this.onSubmit();
  }
  patchValue(res: any) {
    this.homeSec2Form.patchValue({
      heading_text_1: res.heading_text_1,
      heading_text_2: res.heading_text_2,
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
