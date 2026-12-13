/** The app's default categories (lib/data/db/default_categories.dart) and some sample records. */
import type { IconName } from './icons';

export type Kind = 'expense' | 'income';
export interface Category {
  id: string;
  name: string;
  icon: IconName;
  color: string;
}

export const categories: Record<Kind, Category[]> = {
  expense: [
    { id: 'food', name: 'Food', icon: 'bag', color: '#ff8a7a' },
    { id: 'transport', name: 'Transport', icon: 'car', color: '#a99cff' },
    { id: 'bills', name: 'Bills', icon: 'bolt', color: '#ffc14d' },
    { id: 'shopping', name: 'Shopping', icon: 'basket', color: '#5cb8ff' },
    { id: 'health', name: 'Health', icon: 'heart', color: '#ff7ab6' },
    { id: 'fun', name: 'Fun', icon: 'star', color: '#4be3a6' },
    { id: 'home', name: 'Home', icon: 'house', color: '#c9a2ff' },
    { id: 'other', name: 'Other', icon: 'dots', color: '#9aa0b2' },
  ],
  income: [
    { id: 'salary', name: 'Salary', icon: 'cash', color: '#4be3a6' },
    { id: 'freelance', name: 'Freelance', icon: 'briefcase', color: '#5cb8ff' },
    { id: 'gift', name: 'Gift', icon: 'gift', color: '#ff7ab6' },
    { id: 'other', name: 'Other', icon: 'dots', color: '#9aa0b2' },
  ],
};

/** Money is whole cents, as in the app. */
export const samples: { kind: Kind; category: string; minor: number }[] = [
  { kind: 'income', category: 'salary', minor: 28500000 },
  { kind: 'expense', category: 'bills', minor: 1230000 },
  { kind: 'expense', category: 'transport', minor: 185000 },
  { kind: 'expense', category: 'fun', minor: 240000 },
  { kind: 'expense', category: 'food', minor: 642000 },
];
