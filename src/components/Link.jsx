"use client";

import NextLink, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import styles from "./Navigation.module.css";

export function NavigationProgress() {
  return createPortal(
    <div role="status" className={styles.progress}>
      <span className={styles.track} />
      <span className={styles.badge}>
        <svg aria-hidden="true" width="42" height="26" viewBox="0 0 48 28">
          <path
            d="M24 14C13 -1 3 1 3 14s10 15 21 0S45 -1 45 14 35 29 24 14Z"
            pathLength="100"
          />
        </svg>
        Loading
        <span aria-hidden="true" className={styles.dots}>
          <i />
          <i />
          <i />
        </span>
      </span>
    </div>,
    document.body,
  );
}

function LinkProgress() {
  const { pending } = useLinkStatus();
  return pending ? <NavigationProgress /> : null;
}

export default function Link({ children, ...props }) {
  return (
    <NextLink {...props}>
      {children}
      <LinkProgress />
    </NextLink>
  );
}
