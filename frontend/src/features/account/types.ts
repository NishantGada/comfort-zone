export type Account = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'COMPANY';
};

export type Session = { token: string; account: Account };

export type Credentials = { email: string; password: string };

export type Registration = Credentials & { name: string };
