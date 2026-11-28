import React from 'react';

export interface GoogleIconProps {
  name: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  filled?: boolean;
}

/**
 * Reusable Google Material Symbols Icon component for AngelStore web storefront.
 * Uses official Google Fonts Material Symbols Outlined.
 */
export const GoogleIcon: React.FC<GoogleIconProps> = ({
  name,
  size = 20,
  className = '',
  style = {},
  filled = false,
}) => {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: filled
          ? "'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24"
          : "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
        lineHeight: 1,
        verticalAlign: 'middle',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        ...style,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
};

export default GoogleIcon;
