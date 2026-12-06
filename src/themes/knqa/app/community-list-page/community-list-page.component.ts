import {
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import {
  combineLatest,
  Observable,
  of,
  Subscription,
} from 'rxjs';
import {
  map,
  switchMap,
} from 'rxjs/operators';

import { getCollectionPageRoute } from '../../../../app/collection-page/collection-page-routing-paths';
import { getCommunityPageRoute } from '../../../../app/community-page/community-page-routing-paths';
import { DSONameService } from '../../../../app/core/breadcrumbs/dso-name.service';
import { CollectionDataService } from '../../../../app/core/data/collection-data.service';
import { CommunityDataService } from '../../../../app/core/data/community-data.service';
import { PaginatedList } from '../../../../app/core/data/paginated-list.model';
import { RemoteData } from '../../../../app/core/data/remote-data';
import { Collection } from '../../../../app/core/shared/collection.model';
import { Community } from '../../../../app/core/shared/community.model';
import { getFirstCompletedRemoteData } from '../../../../app/core/shared/operators';
import { ErrorComponent } from '../../../../app/shared/error/error.component';
import { ThemedLoadingComponent } from '../../../../app/shared/loading/themed-loading.component';
import { knqaSortByDisplayOrder } from '../knqa-display-order';
import { knqaKnowledgeAreaIcon } from '../shared/knowledge-area-icon/knowledge-area-icon';

/** A collection or sub-area listed inside a knowledge area. */
interface KnqaAreaEntry {
  id: string;
  name: string;
  description: string;
  route: string;
  isSubArea: boolean;
}

/** A knowledge area (top-level community) with its sub-areas and collections. */
interface KnqaArea {
  id: string;
  name: string;
  description: string;
  route: string;
  icon: string;
  collectionCount: number;
  subAreaCount: number;
  entries: KnqaAreaEntry[];
}

/** A knowledge area as shown for the current search: only the entries that match. */
interface KnqaVisibleArea {
  area: KnqaArea;
  entries: KnqaAreaEntry[];
}

/** Enough for every knowledge area and collection: KNQA has a handful of each. */
const PAGE_SIZE = 100;

/**
 * KNQA "Explore Knowledge Areas" page (/community-list): a searchable accordion with one panel
 * per knowledge area listing its collections, in the committee's order (knqa-display-order.ts).
 * Replaces upstream's page heading plus community tree.
 * Upstream base: src/app/community-list-page/community-list-page.component.*
 */
@Component({
  selector: 'ds-themed-community-list-page',
  styleUrls: ['./community-list-page.component.scss'],
  templateUrl: './community-list-page.component.html',
  imports: [
    ErrorComponent,
    FormsModule,
    RouterLink,
    ThemedLoadingComponent,
    TranslateModule,
  ],
})
export class CommunityListPageComponent implements OnInit, OnDestroy {

  areas: KnqaArea[] = null;

  failed = false;

  query = '';

  /** Ids of the knowledge areas whose panel is open. */
  expanded = new Set<string>();

  private subscription: Subscription;

  constructor(
    protected communityDataService: CommunityDataService,
    protected collectionDataService: CollectionDataService,
    protected dsoNameService: DSONameService,
  ) {
  }

  ngOnInit(): void {
    this.subscription = this.communityDataService.findTop({ elementsPerPage: PAGE_SIZE }).pipe(
      getFirstCompletedRemoteData(),
      switchMap((rd: RemoteData<PaginatedList<Community>>) => {
        if (!rd.hasSucceeded) {
          return of(null);
        }
        const communities = knqaSortByDisplayOrder(rd.payload.page);
        return communities.length > 0 ? combineLatest(communities.map((c) => this.toArea(c))) : of([]);
      }),
    ).subscribe((areas: KnqaArea[]) => {
      this.failed = areas === null;
      this.areas = areas ?? [];
      if (this.areas.length > 0) {
        this.expanded.add(this.areas[0].id);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  /** The knowledge areas matching the search, each with the entries to show. */
  get visibleAreas(): KnqaVisibleArea[] {
    const q = this.normalizedQuery;
    return (this.areas ?? [])
      .map((area) => {
        if (!q || this.matches(area, q)) {
          return { area, entries: area.entries };
        }
        const entries = area.entries.filter((entry) => this.matches(entry, q));
        return entries.length > 0 ? { area, entries } : null;
      })
      .filter((visible) => visible !== null);
  }

  isExpanded(area: KnqaArea): boolean {
    return this.expanded.has(area.id);
  }

  toggle(area: KnqaArea): void {
    if (this.expanded.has(area.id)) {
      this.expanded.delete(area.id);
    } else {
      this.expanded.add(area.id);
    }
  }

  expandAll(): void {
    this.visibleAreas.forEach(({ area }) => this.expanded.add(area.id));
  }

  collapseAll(): void {
    this.expanded.clear();
  }

  /** Searching opens the knowledge areas where a collection matches, so the match is visible. */
  onQueryChange(query: string): void {
    this.query = query;
    const q = this.normalizedQuery;
    if (q) {
      this.visibleAreas
        .filter(({ area, entries }) => !this.matches(area, q) || entries.some((entry) => this.matches(entry, q)))
        .forEach(({ area }) => this.expanded.add(area.id));
    }
  }

  private get normalizedQuery(): string {
    return this.query.trim().toLowerCase();
  }

  private matches(item: { name: string, description: string }, q: string): boolean {
    return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
  }

  private toArea(community: Community): Observable<KnqaArea> {
    const subAreas$ = this.communityDataService.findByParent(community.uuid, { elementsPerPage: PAGE_SIZE }).pipe(
      getFirstCompletedRemoteData(),
      map((rd: RemoteData<PaginatedList<Community>>) => rd.hasSucceeded ? knqaSortByDisplayOrder(rd.payload.page) : []),
    );
    const collections$ = this.collectionDataService.findByParent(community.uuid, { elementsPerPage: PAGE_SIZE }).pipe(
      getFirstCompletedRemoteData(),
      map((rd: RemoteData<PaginatedList<Collection>>) => rd.hasSucceeded ? knqaSortByDisplayOrder(rd.payload.page) : []),
    );
    return combineLatest([subAreas$, collections$]).pipe(
      map(([subAreas, collections]: [Community[], Collection[]]) => {
        const name = this.dsoNameService.getName(community);
        return {
          id: community.id,
          name,
          description: community.shortDescription ?? '',
          route: getCommunityPageRoute(community.id),
          icon: knqaKnowledgeAreaIcon(name),
          collectionCount: collections.length,
          subAreaCount: subAreas.length,
          entries: [
            ...subAreas.map((sub) => this.toEntry(sub, getCommunityPageRoute(sub.id), true)),
            ...collections.map((col) => this.toEntry(col, getCollectionPageRoute(col.id), false)),
          ],
        };
      }),
    );
  }

  private toEntry(dso: Community | Collection, route: string, isSubArea: boolean): KnqaAreaEntry {
    return {
      id: dso.id,
      name: this.dsoNameService.getName(dso),
      description: dso.shortDescription ?? '',
      route,
      isSubArea,
    };
  }
}
