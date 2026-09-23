'use client';

import { useState, useEffect } from 'react';

export function useBandwidthDetect() {
  const [isLowBandwidth, setIsLowBandwidth] = useState<boolean>(false);
  const [effectiveType, setEffectiveType] = useState<string>('4g');

  useEffect(() => {
    interface NetworkInformation {
      effectiveType?: string;
      saveData?: boolean;
      addEventListener?: (event: string, callback: () => void) => void;
    }

    const nav = navigator as Navigator & { connection?: NetworkInformation };
    const connection = nav.connection;

    if (connection) {
      const updateNetworkStatus = () => {
        const slowConnection =
          connection.saveData ||
          connection.effectiveType === 'slow-2g' ||
          connection.effectiveType === '2g' ||
          connection.effectiveType === '3g';
        setIsLowBandwidth(!!slowConnection);
        setEffectiveType(connection.effectiveType || '4g');
      };

      updateNetworkStatus();
      if (connection.addEventListener) {
        connection.addEventListener('change', updateNetworkStatus);
      }
    }
  }, []);

  return { isLowBandwidth, effectiveType };
}