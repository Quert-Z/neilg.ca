'use client';

import { useLayoutEffect, useRef } from 'react';
import initializeSite from './site-interactions';

export default function SiteInteractions() {
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (initialized.current) return;
    initializeSite();
    initialized.current = true;
  }, []);

  return null;
}
