import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Community } from '../../../../../../app/core/shared/community.model';
import { Context } from '../../../../../../app/core/shared/context.model';
import { ViewMode } from '../../../../../../app/core/shared/view-mode.model';
import { listableObjectComponent } from '../../../../../../app/shared/object-collection/shared/listable-object/listable-object.decorator';
import { CommunityListElementComponent as BaseComponent } from '../../../../../../app/shared/object-list/community-list-element/community-list-element.component';
import { knqaKnowledgeAreaIcon } from '../../knowledge-area-icon/knowledge-area-icon';

/**
 * KNQA community list element: knowledge-area icon in a tinted square,
 * name, item-count pill and short description.
 */
@Component({
  selector: 'ds-community-list-element',
  styleUrls: ['./community-list-element.component.scss'],
  templateUrl: './community-list-element.component.html',
  imports: [
    RouterLink,
  ],
})
@listableObjectComponent(Community, ViewMode.ListElement, Context.Any, 'knqa')
export class CommunityListElementComponent extends BaseComponent {

  get knowledgeAreaIcon(): string {
    return knqaKnowledgeAreaIcon(this.dsoNameService.getName(this.object));
  }
}
