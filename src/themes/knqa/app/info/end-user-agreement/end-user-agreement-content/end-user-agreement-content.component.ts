import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

/**
 * KNQA End User Agreement text (no upstream themed wrapper exists for the content component).
 * Upstream's text without the footnote about the DSpace software licence.
 * Upstream base: src/app/info/end-user-agreement/end-user-agreement-content/.
 */
@Component({
  selector: 'ds-knqa-end-user-agreement-content',
  templateUrl: './end-user-agreement-content.component.html',
  imports: [
    RouterLink,
    TranslateModule,
  ],
})
export class KnqaEndUserAgreementContentComponent {
}
