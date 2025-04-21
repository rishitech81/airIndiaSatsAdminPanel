import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageRoutingDashboardComponent } from './page-routing-dashboard.component';

describe('PageRoutingDashboardComponent', () => {
  let component: PageRoutingDashboardComponent;
  let fixture: ComponentFixture<PageRoutingDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageRoutingDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PageRoutingDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
