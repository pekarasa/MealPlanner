export type StorageError =
  | { readonly code: 'unavailable'; readonly cause: unknown }
  | { readonly code: 'corrupt'; readonly reason: string }
  | { readonly code: 'unsupportedVersion'; readonly version: unknown }
  | { readonly code: 'writeFailed'; readonly cause: unknown };
