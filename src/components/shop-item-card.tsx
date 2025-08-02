/**
 * @fileOverview This component renders a card for a single item in the shop.
 * It displays the item's icon, title, description, price, and a button to
 * purchase it. It also handles disabled states based on item limits or
 * insufficient funds.
 */

import { type LucideIcon, Coins } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

/**
 * Defines the props for the ShopItemCard component.
 */
type ShopItemCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  price: number;
  onBuy: () => void;
  disabled?: boolean;
  count?: number; // Optional: to display the number of items owned.
};

/**
 * A card component that represents a purchasable item in the shop.
 * @param {ShopItemCardProps} props - The properties for the component.
 * @returns {React.ReactElement} A card displaying a shop item.
 */
export function ShopItemCard({
  icon: Icon,
  title,
  description,
  price,
  onBuy,
  disabled = false,
  count,
}: ShopItemCardProps) {
  return (
    <Card
      className={cn(
        'flex flex-col h-full transition-all',
        // Apply a muted style if the item is disabled.
        disabled ? 'bg-muted/50' : 'hover:border-primary/20'
      )}
    >
      <CardHeader className="flex-row items-start gap-4 space-y-0">
        {/* Item Icon */}
        <div
          className={cn(
            'p-3 rounded-lg',
            disabled ? 'bg-muted-foreground/20 text-muted-foreground' : 'bg-primary/10 text-primary'
          )}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          {/* Item Title and Description */}
          <CardTitle className="font-headline text-lg">{title}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
          {/* Optionally display the number of items the user owns */}
          {count !== undefined && (
            <Badge variant="secondary" className="mt-2 font-semibold">
              Owned: {count}
            </Badge>
          )}
        </div>
      </CardHeader>
      {/* flex-grow pushes the footer to the bottom of the card */}
      <CardContent className="flex-grow" />
      <CardFooter className="flex justify-between items-center">
        {/* Item Price */}
        <div className="flex items-center gap-2 font-bold text-lg text-[hsl(var(--chart-2))]">
          <Coins className="w-5 h-5" />
          <span>{price}</span>
        </div>
        {/* Buy Button */}
        <Button onClick={onBuy} disabled={disabled}>
          Buy Now
        </Button>
      </CardFooter>
    </Card>
  );
}
