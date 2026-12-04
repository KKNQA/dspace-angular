import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { CommunityListService } from '../../../../app/community-list-page/community-list-service';
import { FlatNode } from '../../../../app/community-list-page/flat-node.model';
import {
  buildPaginatedList,
  PaginatedList,
} from '../../../../app/core/data/paginated-list.model';
import { Collection } from '../../../../app/core/shared/collection.model';
import { Community } from '../../../../app/core/shared/community.model';
import { knqaSortByDisplayOrder } from '../knqa-display-order';

/**
 * Upstream's community tree ("View all" page), with knowledge areas and their collections in the
 * committee's order (knqa-display-order.ts) instead of A to Z.
 */
@Injectable()
export class KnqaCommunityListService extends CommunityListService {

  public transformListOfCommunities(listOfPaginatedCommunities: PaginatedList<Community>,
    level: number,
    parent: FlatNode,
    expandedNodes: FlatNode[]): Observable<FlatNode[]> {
    const ordered = buildPaginatedList(
      listOfPaginatedCommunities.pageInfo,
      knqaSortByDisplayOrder(listOfPaginatedCommunities.page ?? []),
      false,
      listOfPaginatedCommunities._links,
    );
    return super.transformListOfCommunities(ordered, level, parent, expandedNodes);
  }

  /**
   * Upstream lists a community's own collections last, right after its node and subcommunity
   * nodes. Reorder just those collection nodes; "show more" nodes and everything else stay put.
   */
  public transformCommunity(community: Community, level: number, parent: FlatNode, expandedNodes: FlatNode[]): Observable<FlatNode[]> {
    return super.transformCommunity(community, level, parent, expandedNodes).pipe(
      map((nodes: FlatNode[]) => {
        const isOwnCollection = (node: FlatNode) =>
          !node.isShowMoreNode && node.payload instanceof Collection && node.parent?.id === community.id;
        const collectionNodes = nodes.filter(isOwnCollection);
        if (collectionNodes.length < 2) {
          return nodes;
        }
        const ordered = knqaSortByDisplayOrder(collectionNodes.map((node) => node.payload as Collection))
          .map((collection) => collectionNodes.find((node) => node.payload === collection));
        let next = 0;
        return nodes.map((node) => isOwnCollection(node) ? ordered[next++] : node);
      }),
    );
  }
}
