import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { EndUserAgreementComponent as BaseComponent } from '../../../../../app/info/end-user-agreement/end-user-agreement.component';
import { BtnDisabledDirective } from '../../../../../app/shared/btn-disabled.directive';
import { KnqaEndUserAgreementContentComponent } from './end-user-agreement-content/end-user-agreement-content.component';

/**
 * KNQA End User Agreement page — upstream page, with the KNQA agreement text.
 */
@Component({
  selector: 'ds-themed-end-user-agreement',
  styleUrls: ['../../../../../app/info/end-user-agreement/end-user-agreement.component.scss'],
  templateUrl: './end-user-agreement.component.html',
  imports: [
    BtnDisabledDirective,
    FormsModule,
    KnqaEndUserAgreementContentComponent,
    TranslateModule,
  ],
})
export class EndUserAgreementComponent extends BaseComponent {
}
