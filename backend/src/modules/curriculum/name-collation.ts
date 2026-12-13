/**
 * Collation applied to every curriculum `name` uniqueness rule (Phase 3.1.2).
 *
 * `strength: 2` = case-insensitive (accent-sensitive) comparison, so "Class 6"
 * and "class 6" collide. The same options are used by:
 *  - the five unique indexes in `*.model.ts` (database-level enforcement), and
 *  - the service duplicate pre-checks in `curriculum.service.ts` (friendly 409
 *    before the insert), so both layers agree on what counts as a duplicate.
 *
 * Stored names keep their original casing — collation only affects comparison.
 */
export const NAME_COLLATION = { locale: 'en', strength: 2 };
