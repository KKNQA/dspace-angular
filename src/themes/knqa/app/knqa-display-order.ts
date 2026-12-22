import { BehaviorSubject } from 'rxjs';

import {
  buildPaginatedList,
  PaginatedList,
} from '../../../app/core/data/paginated-list.model';
import { RemoteData } from '../../../app/core/data/remote-data';
import { hasValue } from '../../../app/shared/empty.util';

/**
 * The display order of knowledge areas (top-level communities) and of the collections inside each,
 * as agreed by the KNQA document classification committee. DSpace itself only sorts them A to Z.
 *
 * Entries are handles, so renaming an area or collection keeps its place. Only the order of
 * siblings matters: areas are compared with areas, and collections with the other collections of
 * the same area. Anything not listed (e.g. a newly created collection) comes after the listed
 * ones, A to Z, until its handle is added here.
 */
export const KNQA_DISPLAY_ORDER: string[] = [
  // 1. Kenya National Qualifications Framework (KNQF)
  '123456789/46',
  '123456789/58', //   KNQF Act
  '123456789/59', //   Regulations
  '123456789/60', //   KNQF Structure
  '123456789/61', //   Pathways and Progression
  '123456789/62', //   Volume of Learning
  '123456789/63', //   Entry Requirements
  '123456789/64', //   Level Descriptors
  // 2. National Policies, Standards, Requirements & Guidelines
  '123456789/45',
  '123456789/52', //   Recognition of Prior Learning (RPL)
  '123456789/53', //   Kenya Credit Accumulation and Transfer (KCAT)
  '123456789/54', //   Accreditation System
  '123456789/55', //   National Qualifications Database (NQD)
  '123456789/56', //   Assessment & Certification
  '123456789/57', //   Quality Assurance of Qualifications
  // 3. Research & Publications
  '123456789/44',
  '123456789/51', //   Annual Status Reports
  '123456789/50', //   Research Papers
  '123456789/49', //   Sessional Papers
  // 4. Institutional Governance
  '123456789/43',
  '123456789/47', //   Strategic Plans
  '123456789/48', //   Service Charters
];

/**
 * The bare handle (e.g. "123456789/46") of a community or collection. In the Angular models
 * `handle` is the object's dc.identifier.uri, a full URL such as
 * "https://erepository.knqa.go.ke/handle/123456789/46" (or an hdl.handle.net URL once handles are
 * registered), so the URL part is dropped.
 */
export function knqaBareHandle(handle: string): string {
  if (!hasValue(handle)) {
    return undefined;
  }
  for (const marker of ['/handle/', 'hdl.handle.net/']) {
    const i = handle.lastIndexOf(marker);
    if (i !== -1) {
      return handle.substring(i + marker.length).replace(/\/+$/, '');
    }
  }
  return handle;
}

/**
 * Returns the objects in KNQA display order. Unlisted objects keep their incoming (A to Z) order,
 * after the listed ones.
 */
export function knqaSortByDisplayOrder<T extends { handle?: string }>(objects: T[]): T[] {
  const rank = (o: T): number => {
    const i = hasValue(o) ? KNQA_DISPLAY_ORDER.indexOf(knqaBareHandle(o.handle)) : -1;
    return i === -1 ? KNQA_DISPLAY_ORDER.length : i;
  };
  return objects
    .map((o, index) => ({ o, index }))
    .sort((a, b) => rank(a.o) - rank(b.o) || a.index - b.index)
    .map(({ o }) => o);
}

/**
 * The same RemoteData with its page of objects in KNQA display order.
 */
export function knqaSortRemoteData<T extends { handle?: string }>(rd: RemoteData<PaginatedList<T>>): RemoteData<PaginatedList<T>> {
  if (!(rd instanceof RemoteData) || !hasValue(rd.payload?.page)) {
    return rd;
  }
  const page = buildPaginatedList(rd.payload.pageInfo, knqaSortByDisplayOrder(rd.payload.page), false, rd.payload._links);
  return new RemoteData(rd.timeCompleted, rd.msToLive, rd.lastUpdated, rd.state, rd.errorMessage, page, rd.statusCode);
}

/**
 * A BehaviorSubject for upstream list components (home page areas, an area's collections) that
 * puts each list it receives in KNQA display order. Upstream's component code stays unchanged:
 * the themed subclass only swaps its subject for this one.
 */
export class KnqaDisplayOrderSubject<T extends { handle?: string }> extends BehaviorSubject<RemoteData<PaginatedList<T>>> {
  constructor() {
    super({} as any);
  }

  next(rd: RemoteData<PaginatedList<T>>): void {
    super.next(knqaSortRemoteData(rd));
  }
}
