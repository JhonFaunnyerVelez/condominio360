// src/utils/environment.ts

/**
 * Detects if the application is running in development mode
 * Based on Vite's MODE environment variable
 */
export const isDevelopment = import.meta.env.MODE === 'development';

/**
 * Gets the current environment mode
 */
export const getEnvironment = import.meta.env.MODE || 'production';

/**
 * Development mode indicator component props
 */
export interface DevelopmentIndicatorProps {
  className?: string;
  showText?: boolean;
}
