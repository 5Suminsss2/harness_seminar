export type IconSize = 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<IconSize, number> = { sm: 16, md: 20, lg: 28 };

// Single source of truth for icon sizing/stroke so every icon in the app is
// visually consistent (CLAUDE.md: "아이콘의 크기와 색상은 공통 훅 또는 공통
// 컴포넌트로 통일"). Color always comes from currentColor, never a prop.
export function useIconProps(size: IconSize = 'md') {
  const px = SIZE_MAP[size];
  return {
    width: px,
    height: px,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
}
