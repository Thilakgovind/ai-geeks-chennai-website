export type SessionUser = {
  uid: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export interface AppClientSession {
  user?: SessionUser;
}
