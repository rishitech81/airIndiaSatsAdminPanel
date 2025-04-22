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
import {
  MatDialogModule,
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApproveContentComponent } from '../../modules/content-approvals/approve-content/approve-content.component';
//import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-home-section4-landing-service-info-card',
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
  templateUrl: './home-section4-landing-service-info-card.component.html',
  styleUrl: './home-section4-landing-service-info-card.component.scss',
})
export class HomeSection4LandingServiceInfoCardComponent {
  formGroup!: FormGroup;
  servicesList: any = [];
  errmsg: any = [];

  constructor(
    private fb: FormBuilder,
    private master: MasterService,
    private toastr: ToastrService,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional()
    private dialogRef: MatDialogRef<HomeSection4LandingServiceInfoCardComponent>
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      services: [null],
      previous_services: [null],
    });
  }
  ngOnInit(): void {
    if (this.dialogData) {
      const selectedItem = this.dialogData.previous_data?.results.map(
        (item: any) => {
          return item.id;
        }
      );
      let services =  this.dialogData.changes_data?.results.map((item: any) => {
        return item.id;
      });
      this.formGroup.patchValue({
        id: this.dialogData?.setting_id,
        services: services,
        previous_services: selectedItem,
      });
      this.formGroup.disable();
    } else {
      this.getPopularServiceList();
    }
    this.getServicesList();
  }

  onServicesChange(evt: any[]) {
    if (evt.length > 6) {
      evt.pop();
      this.formGroup.patchValue({ services: evt });
      this.toastr.error('Please select up to 6 services.', '', {
        timeOut: 10000,
      });
      // this.errmsg = "Please select up to 6 services.";
      // setTimeout(() => {
      //   this.errmsg = '';
      // }, 10000);

      this.getPopularServiceList();
    }
    // else {

    //   this.errmsg = '';
    // }
  }

  // compareItems(item1: any, item2: any): boolean {
  //   return item1 && item2 ? item1.id === item2.id : item1 === item2;
  // }

  getServicesList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getServicesList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          this.servicesList = res?.results;
        },
        (err) => {
          this.toastr.error(err.error.msg, '', {
            timeOut: 1000,
          });
          // this.loading = LoadingState.Ready;
        }
      );
  }

  getPopularServiceList() {
    let params: URLSearchParams = new URLSearchParams();
    this.master
      .getPopularServiceList(params)
      .pipe()
      .subscribe(
        (res: any) => {
          let services = res?.results.map((item: any) => {
            return item.id;
          });
          this.formGroup.patchValue({
            id: res?.setting_id,
            services: services,
          });
          if (this.dialogData) {
            this.formGroup.disable();
          }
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
    if (this.formGroup.valid) {
      let formData = this.formGroup.getRawValue();
      if (!formData.id) {
        delete formData.id;
      }
      delete formData.previous_services;
      this.master
        .addPopularServices(formData)
        .pipe()
        .subscribe(
          (res: any) => {
            this.toastr.success(res?.message, '', {
              timeOut: 1000, // Display for 1 seconds
            });
            this.getPopularServiceList();
          },
          (err) => {}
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
