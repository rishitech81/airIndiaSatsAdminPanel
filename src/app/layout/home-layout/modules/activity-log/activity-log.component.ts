import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import FilterOptions from 'app/core/models/FilterOptions';
import PaginationOptions from 'app/core/models/PaginationOptions';
import { MasterService } from 'app/core/services/master.service';
import { SettingsService } from 'app/core/services/settings.service';
import { ToastrService } from 'ngx-toastr';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { PaginationComponent } from 'app/layout/home-layout/includes/pagination/pagination.component';
import { MenuComponent } from 'app/layout/home-layout/includes/menu/menu.component';
import * as Global from 'app/global';
import { AddTeamMemberComponent } from '../teams/teams/add-team-member/add-team-member.component';
import { AddClienteleComponent } from '../clientele/add-clientele/add-clientele.component';
import { AddNewServicesComponent } from '../services/add-new-services/add-new-services.component';
import { AddGalleryComponent } from '../gallery/add-gallery/add-gallery.component';
import { AddAwardsComponent } from '../awards/add-awards/add-awards.component';
import { HomeCareerSectionInfoCardComponent } from '../../includes/home-career-section-info-card/home-career-section-info-card.component';
import { HomeHeroSectionLandingInfoCardComponent } from '../../includes/home-hero-section-landing-info-card/home-hero-section-landing-info-card.component';
import { HomeMediaInfoCardComponent } from '../../includes/home-media-info-card/home-media-info-card.component';
import { HomeMoreSatsInfoComponent } from '../../includes/home-more-sats-info/home-more-sats-info.component';
import { HomeProgressSectionInfoCardComponent } from '../../includes/home-progress-section-info-card/home-progress-section-info-card.component';
import { HomeSatsInfoComponent } from '../../includes/home-sats-info/home-sats-info.component';
import { HomeSection2LandingInfoCardComponent } from '../../includes/home-section2-landing-info-card/home-section2-landing-info-card.component';
import { HomeSection3LandingInfoCardComponent } from '../../includes/home-section3-landing-info-card/home-section3-landing-info-card.component';
import { HomeSection4LandingServiceInfoCardComponent } from '../../includes/home-section4-landing-service-info-card/home-section4-landing-service-info-card.component';
import { HomeSuccessInfoPageComponent } from '../../includes/home-success-info-page/home-success-info-page.component';
import { HomeTestimonialsInfoComponent } from '../../includes/home-testimonials-info/home-testimonials-info.component';
import { AddCareerManagementComponent } from '../career-management/add-career-management/add-career-management.component';
import { NewCategoryComponent } from '../credential/credential/category/new-category/new-category.component';
import { NewCertificateComponent } from '../credential/credential/certificate/new-certificate/new-certificate.component';
import { NewCredentialsComponent } from '../credential/credential/credentials-list/new-credentials/new-credentials.component';
import { AddEnquiryManagementComponent } from '../enquiry-management/add-enquiry-management/add-enquiry-management.component';
import { AddNewsEventComponent } from '../news-event/add-news-event/add-news-event.component';
import { AboutComponent } from '../pages/about/about.component';
import { PageComponent } from '../pages/page/page.component';
import { WhyAiSatsComponent } from '../pages/why-ai-sats/why-ai-sats.component';
import { NewContactPurposeComponent } from '../settings/contact-purpose/new-contact-purpose/new-contact-purpose.component';
import { NewCustomPageComponent } from '../settings/custom-page/new-custom-page/new-custom-page.component';
import { NewFaqCategoryComponent } from '../settings/faqs/faqs-category/new-faq-category/new-faq-category.component';
import { SiteInfoComponent } from '../settings/site-info/site-info.component';
import { TermsConditionsComponent } from '../settings/terms-conditions/terms-conditions.component';
import { AddTenderComponent } from '../tender/add-tender/add-tender.component';
import { NewBlogComponent } from '../blogs/blogs/new-blog/new-blog.component';
import { EditApplicationComponent } from '../career-management/career-details/edit-application/edit-application.component';
import { NewFaqQuestionComponent } from '../settings/faqs/faq-questions/new-faq-question/new-faq-question.component';
import { HomeContactUsComponent } from '../pages/home/home-contact-us/home-contact-us.component';

@Component({
  selector: 'app-activity-log',
  imports: [
    NgFor,
    NgIf,
    PaginationComponent,
    MenuComponent,
    FormsModule,
    MatIconModule,
    DatePipe,
  ],
  templateUrl: './activity-log.component.html',
  styleUrl: './activity-log.component.scss',
})
export class ActivityLogComponent {
  Global = Global;
  showMore: boolean[] = [];
  showRemarksMore: boolean[] = [];
  item_list: any = [];
  paginationOption: PaginationOptions;
  filterOption: FilterOptions;
  searchSubject = new Subject<string>();
  search_key: string | null = null;

  constructor(
    private dialog: MatDialog,
    private settingService: SettingsService,
    private masterService: MasterService,
    private toastr: ToastrService
  ) {
    this.paginationOption = Global.resetPaginationOptions();
    this.filterOption = Global.resetTableFilterOptions();
    this.checkPermission();
    this.fetchActivityLogList();
  }

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(300), // Adjust debounce time as needed
        distinctUntilChanged()
      )
      .subscribe((data: any) => {
        this.paginationOption = Global.resetPaginationOptions();
        this.filterOption.name = this.search_key;
        this.fetchActivityLogList();
      });
  }

  addItem(data: any = null) {
    this.masterService.activityDetails(data.uuid).subscribe({
      next: (res: any) => {
        const dialogData = {
          ...res?.changes_data,
          changes_data: res?.changes_data,
          previous_data: res?.previous_data,
          request_details: res?.request_details,
          form_type: res?.type ?? null,
          page_type: res?.page ?? null,
          isViewOnly: true,
        };

        switch (data.request_for) {
          case 'services':
            this.dialog
              .open(AddNewServicesComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'teams':
            this.dialog
              .open(AddTeamMemberComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'blogs':
            this.dialog
              .open(NewBlogComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'job_applicants':
            this.dialog
              .open(EditApplicationComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;

          case 'clients':
            this.dialog
              .open(AddClienteleComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'galleries':
            this.dialog
              .open(AddGalleryComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'awards':
            this.dialog
              .open(AddAwardsComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'enquiry':
            this.dialog
              .open(AddEnquiryManagementComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'news':
            this.dialog
              .open(AddNewsEventComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'jobs':
            this.dialog
              .open(AddCareerManagementComponent, {
                data: dialogData,
                disableClose: true,
                width: '1000px',
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'tenders':
            this.dialog
              .open(AddTenderComponent, {
                data: dialogData,
                disableClose: true,
                width: '1000px',
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'credential_categories':
            this.dialog
              .open(NewCategoryComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'certificates':
            this.dialog
              .open(NewCertificateComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'credentials':
            this.dialog
              .open(NewCredentialsComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'faq_categories':
            this.dialog
              .open(NewFaqCategoryComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'faqs':
            this.dialog
              .open(NewFaqQuestionComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'contact_purposes':
            this.dialog
              .open(NewContactPurposeComponent, {
                data: dialogData,
                disableClose: true,
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'custom_pages':
            this.dialog
              .open(TermsConditionsComponent, {
                data: dialogData,
                disableClose: true,
                width: '1000px',
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'site_info':
            this.dialog
              .open(SiteInfoComponent, {
                data: dialogData,
                disableClose: true,
                width: '1000px',
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'pages':
            this.dialog
              .open(NewCustomPageComponent, {
                data: dialogData,
                disableClose: true,
                width: '1000px',
              })
              .afterClosed()
              .subscribe((res: any) => {
                if (res) {
                  this.fetchActivityLogList();
                }
              });
            break;
          case 'home_page':
            switch (res?.type) {
              case 'career':
                this.dialog
                  .open(HomeCareerSectionInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'landing_info':
                this.dialog
                  .open(HomeHeroSectionLandingInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'awards_certificates':
                this.dialog
                  .open(HomeMediaInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'aboutAirIndiaSatsGallery':
                this.dialog
                  .open(HomeMoreSatsInfoComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'gallery':
                this.dialog
                  .open(HomeProgressSectionInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'aboutAirIndiaSats':
                this.dialog
                  .open(HomeSatsInfoComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              case 'sat_offer':
                this.dialog
                  .open(HomeSection2LandingInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              case 'transport_solutions':
                this.dialog
                  .open(HomeSection3LandingInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              case 'popular_services':
                this.dialog
                  .open(HomeSection4LandingServiceInfoCardComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'blog':
                this.dialog
                  .open(HomeSuccessInfoPageComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'news_event':
                this.dialog
                  .open(HomeTestimonialsInfoComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              case 'contact_us':
                this.dialog
                  .open(HomeContactUsComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              default:
                break;
            }
            break;
          case 'page_content':
            switch (res?.page) {
              case 'about_us':
                this.dialog
                  .open(AboutComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'more_about_us':
                this.dialog
                  .open(WhyAiSatsComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;
              case 'awards':
              case 'news_event':
              case 'contact_us':
              case 'credentials':
              case 'faq':
              case 'clientele':
              case 'success_story':
              case 'gallery':
              case 'career':
              case 'tender':
              case 'service':
                this.dialog
                  .open(PageComponent, {
                    data: dialogData,
                    disableClose: true,
                    width: '1000px',
                  })
                  .afterClosed()
                  .subscribe((res: any) => {
                    if (res) {
                      this.fetchActivityLogList();
                    }
                  });
                break;

              default:
                this.toastr.warning(`Unknown request type: ${res.page}`);
                break;
            }
            break;

          default:
            this.toastr.warning(`Unknown request type: ${data.request_for}`);
            break;
        }
      },
    });
  }
  fetchActivityLogList() {
    let params = new URLSearchParams();
    if (this.filterOption.name) {
      params.set('name', this.filterOption.name);
    }
    if (this.paginationOption.page) {
      params.set('page', String(this.paginationOption.page));
    }
    this.masterService.activityList(params).subscribe({
      next: (res: any) => {
        const { results, limit, page, total_pages, total_records } = res;
        this.item_list = results ?? [];
        this.paginationOption = { limit, page, total_pages, total_records };
      },
      error: (err) => {},
    });
  }
  onPageChange(data: any) {
    this.paginationOption.page = data;
    this.fetchActivityLogList();
  }
  permissions: any = [];
  checkPermission() {
    this.settingService.checkPermission({ sec: 'activity_log' }).subscribe({
      next: (res: any) => {
        const { permissions } = res?.results[0];
        this.permissions = permissions;
      },
    });
  }
  clearFilter() {
    this.search_key = null;
    this.paginationOption = Global.resetPaginationOptions();
    this.filterOption = Global.resetTableFilterOptions();
    this.fetchActivityLogList();
  }
}
