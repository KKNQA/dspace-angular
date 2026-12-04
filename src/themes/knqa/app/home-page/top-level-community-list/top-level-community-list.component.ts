import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { Community } from '../../../../../app/core/shared/community.model';
import { TopLevelCommunityListComponent as BaseComponent } from '../../../../../app/home-page/top-level-community-list/top-level-community-list.component';
import { ErrorComponent } from '../../../../../app/shared/error/error.component';
import { ThemedLoadingComponent } from '../../../../../app/shared/loading/themed-loading.component';
import { ObjectCollectionComponent } from '../../../../../app/shared/object-collection/object-collection.component';
import { VarDirective } from '../../../../../app/shared/utils/var.directive';
import { KnqaDisplayOrderSubject } from '../../knqa-display-order';

/**
 * KNQA "Browse Collections" section: heading with view-all link and a
 * responsive card grid of top-level communities, in the committee's order (knqa-display-order.ts).
 */
@Component({
  selector: 'ds-themed-top-level-community-list',
  styleUrls: ['./top-level-community-list.component.scss'],
  templateUrl: './top-level-community-list.component.html',
  imports: [
    AsyncPipe,
    ErrorComponent,
    ObjectCollectionComponent,
    RouterLink,
    ThemedLoadingComponent,
    TranslateModule,
    VarDirective,
  ],
})
export class TopLevelCommunityListComponent extends BaseComponent {
  communitiesRD$ = new KnqaDisplayOrderSubject<Community>();
}
