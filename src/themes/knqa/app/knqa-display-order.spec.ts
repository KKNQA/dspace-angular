import {
  knqaBareHandle,
  knqaSortByDisplayOrder,
} from './knqa-display-order';

describe('KNQA display order', () => {

  describe('knqaBareHandle', () => {
    it('should take the handle from a repository URL', () => {
      expect(knqaBareHandle('https://erepository.knqa.go.ke/handle/123456789/46')).toEqual('123456789/46');
    });

    it('should take the handle from an hdl.handle.net URL', () => {
      expect(knqaBareHandle('https://hdl.handle.net/123456789/46/')).toEqual('123456789/46');
    });

    it('should keep a bare handle as it is', () => {
      expect(knqaBareHandle('123456789/46')).toEqual('123456789/46');
    });

    it('should return undefined without a handle', () => {
      expect(knqaBareHandle(undefined)).toBeUndefined();
    });
  });

  describe('knqaSortByDisplayOrder', () => {
    const area = (name: string, handle: string) => ({ name, handle: `https://erepository.knqa.go.ke/handle/${handle}` });

    it('should put knowledge areas in the committee order, whatever the incoming (A to Z) order', () => {
      const aToZ = [
        area('Institutional Governance', '123456789/43'),
        area('Kenya National Qualifications Framework (KNQF)', '123456789/46'),
        area('National Policies, Standards, Requirements & Guidelines', '123456789/45'),
        area('Research & Publications', '123456789/44'),
      ];
      expect(knqaSortByDisplayOrder(aToZ).map((a) => a.name)).toEqual([
        'Kenya National Qualifications Framework (KNQF)',
        'National Policies, Standards, Requirements & Guidelines',
        'Research & Publications',
        'Institutional Governance',
      ]);
    });

    it('should put unlisted objects last, keeping their incoming order', () => {
      const objects = [
        area('B new', '123456789/900'),
        area('Research & Publications', '123456789/44'),
        area('A new', '123456789/901'),
        { name: 'No handle', handle: undefined },
      ];
      expect(knqaSortByDisplayOrder(objects).map((a) => a.name)).toEqual([
        'Research & Publications',
        'B new',
        'A new',
        'No handle',
      ]);
    });
  });
});
