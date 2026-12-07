"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import styles from "./design.module.css";

export function DesignTabs({
  defaultValue,
  syncParam,
  tabs,
  children,
}: {
  defaultValue: string;
  /** Query parameter that mirrors the active tab, so reloads and pager links stay on it. */
  syncParam?: string;
  tabs: { value: string; label: string; count?: number }[];
  children: React.ReactNode;
}) {
  function onValueChange(value: string) {
    if (!syncParam) return;
    const url = new URL(window.location.href);
    url.searchParams.set(syncParam, value);
    window.history.replaceState(window.history.state, "", url);
  }

  return (
    <TabsPrimitive.Root defaultValue={defaultValue} onValueChange={onValueChange}>
      <TabsPrimitive.List className={styles.tabs}>
        {tabs.map((tab) => (
          <TabsPrimitive.Trigger key={tab.value} value={tab.value} className={styles.tab}>
            {tab.label}
            {tab.count !== undefined ? <span className={styles.tabCount}>{tab.count.toLocaleString()}</span> : null}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {children}
    </TabsPrimitive.Root>
  );
}

export function DesignTabContent({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <TabsPrimitive.Content value={value} className={styles.tabContent}>
      {children}
    </TabsPrimitive.Content>
  );
}
