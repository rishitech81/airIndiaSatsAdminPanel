import { NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SettingsService } from 'app/core/services/settings.service';
import { RouterCardComponent } from 'app/layout/home-layout/includes/router-card/router-card.component';

@Component({
  selector: 'app-page-routing-dashboard',
  imports: [NgFor, RouterModule, RouterCardComponent],
  templateUrl: './page-routing-dashboard.component.html',
  styleUrl: './page-routing-dashboard.component.scss'
})
export class PageRoutingDashboardComponent {
nav_list: any = [
  
  ];
  constructor(private setingService: SettingsService) {
    this.fetchMenu();
  }
  fetchMenu() {
    this.setingService.menuList().subscribe({
      next: (res: any) => {
        this.nav_list = this.getPagesChildItems(res?.results);
      },
      error: (err: any) => {},
    });
  }
  getPagesChildItems(menuData: any[]): any[] {
    const settingsChildItems: any[] = [];

    menuData.forEach((section) => {
      if (section.menuItems) {
        section.menuItems.forEach((menuItem: any) => {
          if (menuItem.label === 'Pages' && menuItem.childMenuItems) {
            settingsChildItems.push(...menuItem.childMenuItems);
          }
        });
      }
    });

    return settingsChildItems;
  }
}
