import {
  TokenBTC,
  TokenETH,
  TokenHYPE,
  TokenNEAR,
  TokenUNI,
  TokenXRP,
} from '@web3icons/react';

interface CoinGlyphProps {
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
}

const PIXEL_SIZES = {
  sm: 28,
  md: 34,
  lg: 36,
} as const;

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  md: 'h-[34px] w-[34px]',
  lg: 'h-[36px] w-[36px]',
} as const;

/**
 * Full-colour circular coin badges powered locally by @web3icons/react.
 * Uses variant="mono" inside branded spans to avoid duplicate SVG clipPath IDs
 * across keep-alive tabs and bottom sheets (which causes icons to render blank in Chromium).
 */
export function CoinGlyph({symbol, size = 'md'}: CoinGlyphProps) {
  const key = symbol.toUpperCase();
  const px = PIXEL_SIZES[size];
  const sizeClass = SIZE_CLASSES[size];

  const renderBadge = () => {
    switch (key) {
      case 'BTC':
        return (
          <span
            aria-label="BTC"
            className="flex h-full w-full items-center justify-center bg-[#F7931A] text-white"
          >
            <TokenBTC variant="mono" size={Math.round(px * 0.72)} />
          </span>
        );
      case 'ETH':
        return (
          <span
            aria-label="ETH"
            className="flex h-full w-full items-center justify-center bg-[#627EEA] text-white"
          >
            <TokenETH variant="mono" size={Math.round(px * 0.74)} />
          </span>
        );
      case 'XRP':
        return (
          <span
            aria-label="XRP"
            className="flex h-full w-full items-center justify-center bg-[#000000] text-white ring-1 ring-inset ring-white/10"
          >
            <TokenXRP variant="mono" size={Math.round(px * 0.66)} />
          </span>
        );
      case 'HYPE':
        return (
          <span
            aria-label="HYPE"
            className="flex h-full w-full items-center justify-center bg-[#072723] text-[#50D2C1]"
          >
            <TokenHYPE variant="mono" size={Math.round(px * 0.74)} />
          </span>
        );
      case 'NEAR':
        return (
          <span
            aria-label="NEAR"
            className="flex h-full w-full items-center justify-center bg-[#FFFFFF] text-[#0B0D10]"
          >
            <TokenNEAR variant="mono" size={Math.round(px * 0.66)} />
          </span>
        );
      case 'UNI':
        return (
          <span
            aria-label="UNI"
            className="flex h-full w-full items-center justify-center bg-[#FF0A6F] text-white"
          >
            <TokenUNI variant="mono" size={Math.round(px * 0.72)} />
          </span>
        );
      default:
        return (
          <span className="flex h-full w-full items-center justify-center bg-[#181C22] font-mono text-[11px] font-semibold text-[#F2EFE9]">
            {key.slice(0, 3)}
          </span>
        );
    }
  };

  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full ${sizeClass}`}
    >
      {renderBadge()}
    </span>
  );
}
