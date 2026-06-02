export type ModelView =
  | 'reverse-dcf'
  | 'comparables'
  | 'three-statement'
  | 'lbo'
  | 'mna'
  | 'portfolio-risk'
  | 'monte-carlo';

export interface SidebarItem {
  id: ModelView;
  label: string;
  description: string;
  icon: any;
}
