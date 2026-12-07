import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders overlays (drawers, dialogs) at the top of the admin, outside any
 * animated/transformed container, so `position: fixed` covers the full screen
 * while still inheriting the admin theme variables.
 */
export const AdminPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const host = (typeof document !== 'undefined' && document.querySelector('.bb-admin')) || document.body;
  return createPortal(children, host);
};
