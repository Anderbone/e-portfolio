export type AuthBoundary = {
  requireSession: boolean;
};

export const protectedAppBoundary: AuthBoundary = {
  requireSession: true
};
