/** Nominally distinguish primitive types without runtime cost. */
/** Add a compile-time-only label to a type without changing its runtime value. */
export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};
