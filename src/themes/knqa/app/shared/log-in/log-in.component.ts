import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { ThemedLoadingComponent } from '../../../../../app/shared/loading/themed-loading.component';
import { LogInContainerComponent } from '../../../../../app/shared/log-in/container/log-in-container.component';
import { LogInComponent as BaseComponent } from '../../../../../app/shared/log-in/log-in.component';

/**
 * KNQA login card: adds a "Staff Login" title to the header dropdown card.
 * On the /login page the page itself shows the title, so the card leaves it out there.
 * Upstream base: src/app/shared/log-in/log-in.component.*
 */
@Component({
  selector: 'ds-themed-log-in',
  templateUrl: './log-in.component.html',
  styleUrls: ['../../../../../app/shared/log-in/log-in.component.scss', './log-in.component.scss'],
  imports: [
    AsyncPipe,
    LogInContainerComponent,
    ThemedLoadingComponent,
    TranslateModule,
  ],
})
export class LogInComponent extends BaseComponent {
}
