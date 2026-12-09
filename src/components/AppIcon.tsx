import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';

export type AppIconName =
  | 'school'
  | 'school-outline'
  | 'log-out-outline'
  | 'log-in-outline'
  | 'person-add-outline'
  | 'mail-outline'
  | 'search-outline'
  | 'close-circle'
  | 'alert-circle'
  | 'information-circle'
  | 'warning-outline'
  | 'layers-outline'
  | 'time-outline'
  | 'checkmark-done-outline'
  | 'checkmark-done-circle-outline'
  | 'trending-up-outline'
  | 'apps-outline'
  | 'flame-outline'
  | 'checkmark-circle'
  | 'checkmark-circle-outline'
  | 'ellipse-outline'
  | 'checkmark-outline'
  | 'refresh-outline'
  | 'book-outline'
  | 'calendar-outline'
  | 'create-outline'
  | 'trash-outline'
  | 'eye-outline'
  | 'eye-off-outline'
  | 'arrow-back'
  | 'add-outline'
  | 'add-circle-outline'
  | 'sparkles'
  | 'filter';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
}

/**
 * Iconos vectoriales SVG limpios basados en react-native-svg.
 * Garantiza renderizado nítido en Web y móvil sin depender de fuentes tipográficas.
 */
export function AppIcon({ name, size = 20, color = '#0F172A' }: AppIconProps) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  function renderShape() {
    switch (name) {
      case 'school':
      case 'school-outline':
        return (
          <>
            <Polygon
              points="12 3 2 8 12 13 22 8 12 3"
              {...strokeProps}
              fill={name === 'school' ? color : 'none'}
            />
            <Path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5" {...strokeProps} />
            <Line x1="22" y1="8" x2="22" y2="14" {...strokeProps} />
          </>
        );

      case 'log-out-outline':
        return (
          <>
            <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...strokeProps} />
            <Polyline points="16 17 21 12 16 7" {...strokeProps} />
            <Line x1="21" y1="12" x2="9" y2="12" {...strokeProps} />
          </>
        );

      case 'log-in-outline':
        return (
          <>
            <Path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" {...strokeProps} />
            <Polyline points="10 17 15 12 10 7" {...strokeProps} />
            <Line x1="15" y1="12" x2="3" y2="12" {...strokeProps} />
          </>
        );

      case 'person-add-outline':
        return (
          <>
            <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" {...strokeProps} />
            <Circle cx="8.5" cy="7" r="4" {...strokeProps} />
            <Line x1="20" y1="8" x2="20" y2="14" {...strokeProps} />
            <Line x1="23" y1="11" x2="17" y2="11" {...strokeProps} />
          </>
        );

      case 'mail-outline':
        return (
          <>
            <Rect x="2" y="4" width="20" height="16" rx="2" {...strokeProps} />
            <Polyline points="22,6 12,13 2,6" {...strokeProps} />
          </>
        );

      case 'search-outline':
        return (
          <>
            <Circle cx="11" cy="11" r="7" {...strokeProps} />
            <Line x1="20" y1="20" x2="16.2" y2="16.2" {...strokeProps} />
          </>
        );

      case 'close-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" fill={color} />
            <Line x1="9" y1="9" x2="15" y2="15" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
            <Line x1="15" y1="9" x2="9" y2="15" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
          </>
        );

      case 'alert-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...strokeProps} />
            <Line x1="12" y1="8" x2="12" y2="12.5" {...strokeProps} />
            <Circle cx="12" cy="16" r="0.8" fill={color} />
          </>
        );

      case 'information-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...strokeProps} />
            <Line x1="12" y1="11" x2="12" y2="16" {...strokeProps} />
            <Circle cx="12" cy="8" r="0.8" fill={color} />
          </>
        );

      case 'warning-outline':
        return (
          <>
            <Path
              d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
              {...strokeProps}
            />
            <Line x1="12" y1="9" x2="12" y2="13.5" {...strokeProps} />
            <Circle cx="12" cy="17" r="0.8" fill={color} />
          </>
        );

      case 'layers-outline':
        return (
          <>
            <Polygon points="12 2 2 7 12 12 22 7 12 2" {...strokeProps} />
            <Polyline points="2 12 12 17 22 12" {...strokeProps} />
            <Polyline points="2 17 12 22 22 17" {...strokeProps} />
          </>
        );

      case 'time-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...strokeProps} />
            <Polyline points="12 7 12 12 15.5 14" {...strokeProps} />
          </>
        );

      case 'checkmark-done-outline':
        return (
          <>
            <Polyline points="3 13 7.5 17.5 16 7" {...strokeProps} />
            <Polyline points="11.5 17.5 21 7" {...strokeProps} />
          </>
        );

      case 'checkmark-done-circle-outline':
      case 'checkmark-circle-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...strokeProps} />
            <Polyline points="8.5 12.5 11 15 16 9.5" {...strokeProps} />
          </>
        );

      case 'checkmark-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9.5" fill={color} />
            <Polyline
              points="8 12.3 10.8 15 16.2 9.2"
              stroke="#FFFFFF"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        );

      case 'ellipse-outline':
        return <Circle cx="12" cy="12" r="9" {...strokeProps} />;

      case 'checkmark-outline':
        return <Polyline points="5 12.5 9.5 17 19 7.5" {...strokeProps} />;

      case 'trending-up-outline':
        return (
          <>
            <Polyline points="22 7 13.5 15.5 8.5 10.5 2 17" {...strokeProps} />
            <Polyline points="16 7 22 7 22 13" {...strokeProps} />
          </>
        );

      case 'apps-outline':
        return (
          <>
            <Rect x="3" y="3" width="7" height="7" rx="1.5" {...strokeProps} />
            <Rect x="14" y="3" width="7" height="7" rx="1.5" {...strokeProps} />
            <Rect x="3" y="14" width="7" height="7" rx="1.5" {...strokeProps} />
            <Rect x="14" y="14" width="7" height="7" rx="1.5" {...strokeProps} />
          </>
        );

      case 'flame-outline':
        return (
          <Path
            d="M12 2c.5 3.5-2.5 5.3-2.5 8.2 0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0-.8-.2-1.5-.6-2.2 2.4 1.4 4.1 4 4.1 6.7a6 6 0 1 1-12 0c0-3.3 2.2-6 4.5-8.5.5-.6 1-2.5 1.5-4.2z"
            {...strokeProps}
          />
        );

      case 'refresh-outline':
        return (
          <>
            <Polyline points="21 4 21 9 16 9" {...strokeProps} />
            <Path d="M20.5 14a8.5 8.5 0 1 1-2.2-7.8L21 9" {...strokeProps} />
          </>
        );

      case 'book-outline':
        return (
          <>
            <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" {...strokeProps} />
            <Path
              d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
              {...strokeProps}
            />
          </>
        );

      case 'calendar-outline':
        return (
          <>
            <Rect x="3" y="4" width="18" height="17" rx="2" {...strokeProps} />
            <Line x1="16" y1="2" x2="16" y2="6" {...strokeProps} />
            <Line x1="8" y1="2" x2="8" y2="6" {...strokeProps} />
            <Line x1="3" y1="10" x2="21" y2="10" {...strokeProps} />
          </>
        );

      case 'create-outline':
        return (
          <>
            <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" {...strokeProps} />
            <Path
              d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
              {...strokeProps}
            />
          </>
        );

      case 'trash-outline':
        return (
          <>
            <Polyline points="3 6 5 6 21 6" {...strokeProps} />
            <Path
              d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              {...strokeProps}
            />
            <Line x1="10" y1="11" x2="10" y2="17" {...strokeProps} />
            <Line x1="14" y1="11" x2="14" y2="17" {...strokeProps} />
          </>
        );

      case 'eye-outline':
        return (
          <>
            <Path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" {...strokeProps} />
            <Circle cx="12" cy="12" r="3" {...strokeProps} />
          </>
        );

      case 'eye-off-outline':
        return (
          <>
            <Path
              d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.1-5.9"
              {...strokeProps}
            />
            <Path
              d="M9.9 4.2A10.4 10.4 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-3.2 4.3"
              {...strokeProps}
            />
            <Line x1="2" y1="2" x2="22" y2="22" {...strokeProps} />
          </>
        );

      case 'arrow-back':
        return (
          <>
            <Line x1="19" y1="12" x2="5" y2="12" {...strokeProps} />
            <Polyline points="12 19 5 12 12 5" {...strokeProps} />
          </>
        );

      case 'add-outline':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="19" {...strokeProps} />
            <Line x1="5" y1="12" x2="19" y2="12" {...strokeProps} />
          </>
        );

      case 'add-circle-outline':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...strokeProps} />
            <Line x1="12" y1="8" x2="12" y2="16" {...strokeProps} />
            <Line x1="8" y1="12" x2="16" y2="12" {...strokeProps} />
          </>
        );

      case 'sparkles':
        return (
          <>
            <Path
              d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"
              fill={color}
            />
            <Path
              d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"
              fill={color}
            />
          </>
        );

      case 'filter':
        return (
          <Polygon
            points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"
            {...strokeProps}
          />
        );
    }
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderShape()}
    </Svg>
  );
}
