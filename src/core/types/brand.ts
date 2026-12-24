/** Nominally distinguish primitive types without runtime cost. */
export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};
