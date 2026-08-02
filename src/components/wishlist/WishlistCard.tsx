import { useTranslation } from '@hooks/useTranslation';
import type { WishlistItem } from '@lib/config/types';

interface WishlistCardProps {
  item: WishlistItem;
}

export function WishlistCard({ item }: WishlistCardProps) {
  const { t } = useTranslation();

  return (
    <a
      href={item.amazonUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-lg bg-card shadow-md transition-transform duration-200 hover:scale-[1.02] hover:shadow-lg"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <span className="text-4xl">🎁</span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

        {item.price && (
          <span className="absolute top-3 right-3 rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground text-sm shadow-md">
            {item.price}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="line-clamp-2 font-semibold text-base leading-tight transition-colors group-hover:text-primary">
          {item.name}
        </h3>
        <p className="line-clamp-2 flex-1 text-muted-foreground text-sm">{item.description}</p>
        <div className="mt-2 flex items-center gap-1.5 font-medium text-primary text-sm">
          <span>🛒</span>
          <span>{t('wishlist.buyOnAmazon')}</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
        </div>
      </div>
    </a>
  );
}
