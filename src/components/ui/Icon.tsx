import type { ReactNode, SVGProps } from 'react';
import { useIconProps } from '../../hooks/useIconProps';
import type { IconSize } from '../../hooks/useIconProps';

interface IconBaseProps extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  size?: IconSize;
}

function IconBase({ size = 'md', children, ...rest }: IconBaseProps & { children: ReactNode }) {
  const iconProps = useIconProps(size);
  return (
    <svg {...iconProps} {...rest} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export function PlusIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  );
}

export function ChevronLeftIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M15 18l-6-6 6-6" />
    </IconBase>
  );
}

export function ChevronRightIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M9 6l6 6-6 6" />
    </IconBase>
  );
}

export function CheckIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M5 13l4 4L19 7" />
    </IconBase>
  );
}

export function AlertIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M12 9v4M12 17h.01" />
      <path d="M10.3 3.9L2.7 17.1a1.8 1.8 0 001.6 2.7h15.4a1.8 1.8 0 001.6-2.7L13.7 3.9a1.8 1.8 0 00-3.4 0z" />
    </IconBase>
  );
}

export function RefreshIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M21 12a9 9 0 10-2.6 6.3M21 12v-5M21 12h-5" />
    </IconBase>
  );
}

export function DownloadIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
    </IconBase>
  );
}

export function FilterIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6h16M8 12h8M11 18h2" />
    </IconBase>
  );
}

export function LogOutIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M9 4H6a2 2 0 00-2 2v12a2 2 0 002 2h3M16 17l5-5-5-5M21 12H9" />
    </IconBase>
  );
}

export function UserIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0115 0" />
    </IconBase>
  );
}

export function ArchiveIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8M10 13h4" />
    </IconBase>
  );
}

export function TicketIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M4 8a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 000-4V8z" />
      <path d="M14 6v12" strokeDasharray="2 2" />
    </IconBase>
  );
}

export function SettingsIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </IconBase>
  );
}

export function CloseIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </IconBase>
  );
}

export function ShareIcon(props: IconBaseProps) {
  return (
    <IconBase {...props}>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="M8.2 10.7l7.6-4.4M8.2 13.3l7.6 4.4" />
    </IconBase>
  );
}
