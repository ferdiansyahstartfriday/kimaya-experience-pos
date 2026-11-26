export type Role = 'cs' | 'admin' | 'owner';
export type MenuItem = { key: string; label: string; path: string };
export type SharedProps = {
    auth: { user: { name: string; role: Role; branch: string | null } | null };
    menu: MenuItem[];
};
