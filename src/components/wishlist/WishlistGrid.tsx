import { useTranslation } from '@hooks/useTranslation';
import type { WishlistItem } from '@lib/config/types';
import { WishlistCard } from './WishlistCard';

interface WishlistGridProps {
  items: WishlistItem[];
  amazonUrl: string;
}

export function WishlistGrid({ items, amazonUrl }: WishlistGridProps) {
  const { t } = useTranslation();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-5xl">💝</span>
        <h3 className="mt-4 font-semibold text-lg">{t('wishlist.empty')}</h3>
        <p className="mt-1 text-muted-foreground text-sm">{t('wishlist.emptyHint')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <WishlistCard key={item.name} item={item} />
        ))}
      </div>

      <a
        href={amazonUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground text-sm transition-all duration-200 hover:scale-105 hover:bg-primary/80 hover:shadow-lg"
      >
        <span>🛍️</span>
        <span>{t('wishlist.viewFullWishlist')}</span>
        <span>→</span>
      </a>
    </div>
  );
}
