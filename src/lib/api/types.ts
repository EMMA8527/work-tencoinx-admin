/** Shape of a value after the API's JSON round-trip (Dates arrive as ISO strings). */
export type Serialized<T> = T extends Date
  ? string
  : T extends (infer U)[]
    ? Serialized<U>[]
    : T extends object
      ? { [K in keyof T]: Serialized<T[K]> }
      : T;

/** Response type of an API route handler's data function. */
export type ApiData<F extends (...args: never[]) => unknown> = Serialized<Awaited<ReturnType<F>>>;
