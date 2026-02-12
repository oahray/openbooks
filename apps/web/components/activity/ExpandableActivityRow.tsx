"use client";

import * as React from "react";
import { ActivityEvent } from "@/lib/types";
import { summarizeActivity } from "./ActivityRow";
import { formatDateTime } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

// Compute which keys have changed between before and after
function computeDiff(before: unknown, after: unknown): Set<string> {
  const changed = new Set<string>();
  if (
    !before ||
    !after ||
    typeof before !== "object" ||
    typeof after !== "object"
  ) {
    return changed;
  }

  const beforeObj = before as Record<string, unknown>;
  const afterObj = after as Record<string, unknown>;

  const allKeys = new Set([
    ...Object.keys(beforeObj),
    ...Object.keys(afterObj),
  ]);
  for (const key of allKeys) {
    const beforeVal = beforeObj[key];
    const afterVal = afterObj[key];
    if (JSON.stringify(beforeVal) !== JSON.stringify(afterVal)) {
      changed.add(key);
    }
  }
  return changed;
}

// Render JSON with highlighted changed fields
function renderJsonWithHighlights(
  obj: unknown,
  changedKeys: Set<string>,
  highlightColor: "red" | "green"
): React.ReactNode {
  const jsonStr = JSON.stringify(obj, null, 2);
  if (changedKeys.size === 0) {
    return <span>{jsonStr}</span>;
  }

  const lines = jsonStr.split("\n");
  const bgColor =
    highlightColor === "red"
      ? "bg-red-100 dark:bg-red-900/30"
      : "bg-green-100 dark:bg-green-900/30";

  return lines.map((line, idx) => {
    const isChanged = Array.from(changedKeys).some((key) => {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const keyPattern = new RegExp(`"${escapedKey}"\\s*:`);
      return keyPattern.test(line);
    });

    if (isChanged) {
      const keyValueMatch = line.match(/^(\s*"[^"]+"\s*:\s*)(.*)$/);
      if (keyValueMatch) {
        const [, keyPart, valuePart] = keyValueMatch;
        return (
          <span key={idx}>
            {keyPart}
            <span className={bgColor}>{valuePart}</span>
            {"\n"}
          </span>
        );
      }
      // Fallback: highlight entire line if pattern doesn't match
      return (
        <span key={idx} className={bgColor}>
          {line}
          {"\n"}
        </span>
      );
    }
    return (
      <span key={idx}>
        {line}
        {"\n"}
      </span>
    );
  });
}

export function ExpandableActivityRow({ e }: { e: ActivityEvent }) {
  const [expanded, setExpanded] = React.useState(false);
  const summary = summarizeActivity(e);
  const isMemberJoined =
    e.entity_type === "members" && e.action === "insert";
  const fullJson = e.after_json ?? e.before_json ?? null;
  const hasBeforeAfter = !!(e.before_json && e.after_json);
  const changedKeys = hasBeforeAfter
    ? computeDiff(e.before_json, e.after_json)
    : new Set<string>();

  return (
    <>
      <tr
        className="border-t cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <td className="px-3 py-2">
          <div className="flex items-center gap-2">
            {fullJson && (
              <span className="text-muted-foreground">
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
            )}
            <span>{formatDateTime(e.created_at)}</span>
          </div>
        </td>
        <td className="px-3 py-2">
          {isMemberJoined ? "Joined the org" : e.action}
        </td>
        <td className="px-3 py-2">
          <div className="text-sm">
            {isMemberJoined ? "—" : (summary || "No summary available")}
          </div>
        </td>
        <td className="px-3 py-2">
          <div className="text-xs text-muted-foreground">
            {e.actor_email || "—"}
          </div>
        </td>
      </tr>
      {expanded && fullJson && (
        <tr className="border-t bg-muted/30">
          <td colSpan={4} className="px-3 py-4">
            <div className="rounded-md bg-background p-4">
              {hasBeforeAfter ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-semibold mb-2 text-muted-foreground">
                      Before:
                    </div>
                    <div className="text-xs font-mono whitespace-pre-wrap break-words bg-background p-3 rounded border border-red-200 dark:border-red-800 overflow-x-auto">
                      {renderJsonWithHighlights(e.before_json, changedKeys, "red")}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold mb-2 text-muted-foreground">
                      After:
                    </div>
                    <div className="text-xs font-mono whitespace-pre-wrap break-words bg-background p-3 rounded border border-green-200 dark:border-green-800 overflow-x-auto">
                      {renderJsonWithHighlights(e.after_json, changedKeys, "green")}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs font-mono whitespace-pre-wrap break-words bg-background p-3 rounded border overflow-x-auto">
                  {JSON.stringify(fullJson, null, 2)}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
