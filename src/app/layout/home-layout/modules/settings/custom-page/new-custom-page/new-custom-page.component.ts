import { Component, Inject, Optional } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  FormsModule,
  ReactiveFormsModule,
  FormArray,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Editor, NgxEditorModule } from 'ngx-editor';
import { ToastrService } from 'ngx-toastr';
import { SettingsService } from '../../../../../../core/services/settings.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NgFor, NgIf, NgTemplateOutlet, TitleCasePipe } from '@angular/common';
import * as Global from '../../../../../../global';
import { MenuComponent } from 'app/layout/home-layout/includes/menu/menu.component';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { ApproveContentComponent } from '../../../content-approvals/approve-content/approve-content.component';
import { MatSelectModule } from '@angular/material/select';
@Component({
  selector: 'app-new-custom-page',
  imports: [
    FormsModule,
    NgIf,
    ReactiveFormsModule,
    NgxEditorModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MenuComponent,
    NgFor,
    MatDialogModule,
    TitleCasePipe,
    NgTemplateOutlet,
    MatSelectModule,
  ],
  templateUrl: './new-custom-page.component.html',
  styleUrl: './new-custom-page.component.scss',
})
export class NewCustomPageComponent {
  Global = Global;
  formGroup!: FormGroup;
  editInfo: boolean = false;
  editor!: Editor;
  id: any = null;
  constructor(
    private settingService: SettingsService,
    private fb: FormBuilder,
    public toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any,
    private dialog: MatDialog,
    @Optional() private dialogRef: MatDialogRef<NewCustomPageComponent>
  ) {
    this.id = this.route.snapshot.params['id'];
  }
  ngOnInit(): void {
    this.editor = new Editor();
    this.formGroup = this.fb.group({
      page_id: [""],
      page_menu: ["", Validators.required],
      page_title: ["", Validators.required],
      status: ['active', Validators.required],
      display_text: ["", Validators.required],
      file_preview: [""],
      file: [""],
      is_fdel:[""],
      blone_caption_text: [""],
      blone_title: [""],
      blone_short_quotes: [""],
      blone_description: [""],
      blone_feature_list: this.fb.array([]),
      blthree_title: [""],
      blthree_caption_text: [""],
      blthree_description: [""],
      blthree_feature_list: this.fb.array([]),
      blfour_caption_text: [""],
      blfour_title: [""],
      blfour_description: [""],
      blfour_feature_list: this.fb.array([]),
      blfive_title: [""],
      blfive_description: [""],
      blfive_feature_list: this.fb.array([]),
      blone_file_rec: [""],
      blone_file_rec_preview: [""],
      is_fdel_rec:[""],
      blone_file_sqa_up: [""],
      blone_file_sqa_up_preview: [""],
      is_fdel_sqa_up: [""],
      blone_file_sqa_dn: [""],
      blone_file_sqa_dn_preview: [""],
      is_fdel_sqa_dn: [""],
      bltwo_strip_file: [""],
      bltwo_strip_file_preview: [""],
      is_fdel_strip: [""],
      blfour_file: [""],
      blfour_file_preview: [""],
      is_fdel_four: [""],
    });
    if (this.id) {
      this.fetchCMSData();
    }
    if (this.dialogData?.temp_id) {
      this.patchValue(this.dialogData);
      this.formGroup.disable();
    }
  }
  get blone_feature_list(): FormArray {
    return this.formGroup.get('blone_feature_list') as FormArray;
  }
  addBlOneNewFeature(index: number) {
    let formGroup = this.blone_feature_list.at(index);
    this.blone_feature_list.push(this.blOneNewFeature());
  }
  deleteBlOneNewFeature(index: number) {
    this.blone_feature_list.removeAt(index);
  }
  blOneNewFeature(item: any = {}) {
    return this.fb.group({
      title: [item?.title ?? "", Validators.required],
    });
  }
  get blthree_feature_list(): FormArray {
    return this.formGroup.get('blthree_feature_list') as FormArray;
  }
  addBlThreeNewFeature(index: number) {
    let formGroup = this.blthree_feature_list.at(index);
    this.blthree_feature_list.push(this.blThreeNewFeature());
  }
  deleteBlThreeNewFeature(index: number) {
    this.blthree_feature_list.removeAt(index);
  }
  blThreeNewFeature(item: any = {}) {
    return this.fb.group({
      title: [item?.title ?? "", Validators.required],
      description: [item?.description ?? "", Validators.required],
    });
  }
  get blfour_feature_list(): FormArray {
    return this.formGroup.get('blfour_feature_list') as FormArray;
  }
  addBlFourNewFeature(index: number) {
    let formGroup = this.blfour_feature_list.at(index);
    this.blfour_feature_list.push(this.blThreeNewFeature());
  }
  deleteBlFourNewFeature(index: number) {
    this.blfour_feature_list.removeAt(index);
  }
  get blfive_feature_list(): FormArray {
    return this.formGroup.get('blfive_feature_list') as FormArray;
  }
  addBlFiveNewFeature(index: number) {
    let formGroup = this.blfive_feature_list.at(index);
    this.blfive_feature_list.push(this.blThreeNewFeature());
  }
  deleteBlFiveNewFeature(index: number) {
    this.blfive_feature_list.removeAt(index);
  }

  fetchCMSData() {
    let params = new URLSearchParams();
    params.set('page_id', this.id);
    this.settingService.customPageDetails(params).subscribe({
      next: (res: any) => {
        this.patchValue(res);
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
  onSubmit(stay_same_page: boolean = false) {
    this.formGroup.markAllAsTouched();

    if (this.formGroup.valid) {
      this.formGroup.disable();
      let formData = this.formGroup.getRawValue();
      delete formData.blone_feature_list;
      delete formData.blthree_feature_list;
      delete formData.blfour_feature_list;
      delete formData.blfive_feature_list;
      delete formData.file_preview;
      delete formData.blone_file_rec_preview;
      delete formData.blone_file_sqa_up_preview;
      delete formData.blone_file_sqa_dn_preview;
      delete formData.bltwo_strip_file_preview;
      delete formData.blfour_file_preview;
      formData.blone_feature_list = JSON.stringify(
        this.blone_feature_list.value
      );
      formData.blthree_feature_list = JSON.stringify(
        this.blthree_feature_list.value
      );
      formData.blfour_feature_list = JSON.stringify(
        this.blfour_feature_list.value
      );
      formData.blfive_feature_list = JSON.stringify(
        this.blfive_feature_list.value
      );
      if (!formData.page_id) {
        delete formData.page_id;
        delete formData.is_fdel;
        delete formData.is_fdel_rec;
        delete formData.is_fdel_sqa_up;
        delete formData.is_fdel_sqa_dn;
        delete formData.blone_file_rec;
        delete formData.is_fdel_strip;
        delete formData.is_fdel_four;
      } else {
        if (formData.is_fdel != 'y') {
          formData.is_fdel = 'n';
        }
        if (!formData.file) {
          delete formData.file;
        }
        if (formData.is_fdel_sqa_up != 'y') {
          formData.is_fdel_sqa_up = 'n';
        }
        if (!formData.blone_file_sqa_up) {
          delete formData.blone_file_sqa_up;
        }
        if (formData.is_fdel_sqa_dn != 'y') {
          formData.is_fdel_sqa_dn = 'n';
        }
        if (!formData.blone_file_sqa_dn) {
          delete formData.blone_file_sqa_dn;
        }
        if (formData.is_fdel_rec != 'y') {
          formData.is_fdel_rec = 'n';
        }
        if (!formData.blone_file_rec) {
          delete formData.blone_file_rec;
        }
        if (formData.is_fdel_strip != 'y') {
          formData.is_fdel_strip = 'n';
        }
        if (!formData.bltwo_strip_file) {
          delete formData.bltwo_strip_file;
        }
        if (formData.is_fdel_four != 'y') {
          formData.is_fdel_four = 'n';
        }
        if (!formData.blfour_file) {
          delete formData.blfour_file;
        }
      }

      this.settingService.submitCustomPage(formData).subscribe({
        next: (res: any) => {
          this.editInfo = !this.editInfo;
          if (stay_same_page) {
            this.fetchCMSData();
          } else {
            this.router.navigateByUrl('/settings/custom-page');
          }
          this.toastr.success(res?.message);
        },
        error: (err: any) => {
          this.formGroup.enable();
        },
      });
    }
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
    this.blone_feature_list.clear();
    this.blthree_feature_list.clear();
    this.blfour_feature_list.clear();
    if (res?.blone_feature_list) {
      res.blone_feature_list = JSON.parse(res.blone_feature_list);
      res.blone_feature_list.forEach((element: any) => {
        this.blone_feature_list.push(this.blOneNewFeature(element));
      });
    }
    if (res?.blthree_feature_list) {
      res.blthree_feature_list = JSON.parse(res.blthree_feature_list);
      res.blthree_feature_list.forEach((element: any) => {
        this.blthree_feature_list.push(this.blThreeNewFeature(element));
      });
    }
    if (res?.blfour_feature_list) {
      res.blfour_feature_list = JSON.parse(res.blfour_feature_list);
      res.blfour_feature_list.forEach((element: any) => {
        this.blfour_feature_list.push(this.blThreeNewFeature(element));
      });
    }
    if (res?.blfive_feature_list && res?.blfive_feature_list != 'null') {
      res.blfive_feature_list = JSON.parse(res.blfive_feature_list);
      res.blfive_feature_list.forEach((element: any) => {
        this.blfive_feature_list.push(this.blThreeNewFeature(element));
      });
    }
    this.formGroup.patchValue({
      page_id: res?.id,
      page_menu: res?.page_menu??"",
      page_title: res?.page_title??"",
      status: res?.status??"",
      display_text: res?.display_text??"",
      file_preview: res?.file_path ? Global.BACKEND_URL + res?.file_path : "",
      blone_file_rec_preview: res?.blone_file_rec
        ? Global.BACKEND_URL + res?.blone_file_rec
        : "",
      blone_file_sqa_up_preview: res?.blone_file_sqa_up
        ? Global.BACKEND_URL + res?.blone_file_sqa_up
        : "",
      blone_file_sqa_dn_preview: res?.blone_file_sqa_dn
        ? Global.BACKEND_URL + res?.blone_file_sqa_dn
        : "",
      bltwo_strip_file_preview: res?.bltwo_strip_file
        ? Global.BACKEND_URL + res?.bltwo_strip_file
        : "",
      blfour_file_preview: res?.blfour_file
        ? Global.BACKEND_URL + res?.blfour_file
        : "",
      blone_caption_text: res?.blone_caption_text??"",
      blone_title: res?.blone_title??"",
      blone_short_quotes: res?.blone_short_quotes??"",
      blone_description: res?.blone_description??"",
      blthree_title: res?.blthree_title??"",
      blthree_caption_text: res?.blthree_caption_text??"",
      blthree_description: res?.blthree_description??"",
      blfour_caption_text: res?.blfour_caption_text??"",
      blfour_title: res?.blfour_title??"",
      blfour_description: res?.blfour_description??"",
      blfive_title: res?.blfive_title??"",
      blfive_description: res?.blfive_description??"",
    });
  }
  deleteFile(item: any) {
    this.formGroup.patchValue({
      [item?.file]: null,
      [item?.file_preview]: null,
      [item?.is_fdel]: 'y',
    });
    if (this.id) {
      this.onSubmit(true);
    }
  }
}
