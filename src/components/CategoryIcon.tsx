import {
  Briefcase,
  Car,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Sparkles,
  Store,
  Utensils,
  Wallet,
} from 'lucide-react';
import { CategoryId } from '../types';

interface CategoryIconProps {
  category: CategoryId;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (category) {
    case 'salary':
      return <Briefcase className={className} />;
    case 'freelance':
      return <Laptop className={className} />;
    case 'business':
      return <Store className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'other_income':
      return <Wallet className={className} />;
    case 'food':
      return <Utensils className={className} />;
    case 'transport':
      return <Car className={className} />;
    case 'housing':
      return <Home className={className} />;
    case 'health':
      return <HeartPulse className={className} />;
    case 'education':
      return <GraduationCap className={className} />;
    case 'leisure':
      return <Sparkles className={className} />;
    case 'other_expense':
    default:
      return <MoreHorizontal className={className} />;
  }
}
