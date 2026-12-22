import React, { useState } from 'react';
import { useDocsVersion } from '@docusaurus/plugin-content-docs/client';

/**
 * Extracts the leading major version integer from strings like:
 * "5.4", "5.4.0", "6.2 (Current)", or "6.3 (Upcoming)"
 */
function getMajorVersion(versionString) {
  if (!versionString) return null;
  const match = String(versionString).match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export default function Since({ version }) {
  const [expanded, setExpanded] = useState(false);

  // Safely read the active doc version context (returns null if used outside /docs, e.g. in /about)
  let docVersion = null;
  try {
    docVersion = useDocsVersion();
  } catch (e) {
    docVersion = null;
  }

  const targetMajor = getMajorVersion(version);
  // Prefer .label so 'current' (/docs/next) resolves to e.g. "6.3 (Upcoming)" rather than "current"
  const activeVersionLabel = docVersion?.label || docVersion?.version;
  const currentMajor = getMajorVersion(activeVersionLabel);

  // Show the full badge if:
  // 1. User clicked to expand it, OR
  // 2. We can't determine versions, OR
  // 3. The current doc's major version is <= the feature's major version (e.g., 5.x doc with Since 5.4)
  const isCollapsedByDefault =
    currentMajor !== null &&
    targetMajor !== null &&
    currentMajor > targetMajor;

  if (!isCollapsedByDefault || expanded) {
    return (
      <span
        className="badge badge--info"
        style={{
          marginLeft: '0.4rem',
          verticalAlign: 'middle',
          fontSize: '0.75rem',
          cursor: isCollapsedByDefault ? 'pointer' : 'default',
        }}
        title={
          isCollapsedByDefault
            ? 'Click to collapse version info'
            : `Introduced in Joomla! ${version}`
        }
        onClick={() => {
          if (isCollapsedByDefault) setExpanded(false);
        }}
      >
        Since {version}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setExpanded(true)}
      title={`Introduced in Joomla! ${version} (click to show)`}
      aria-label={`Show version introduced: Joomla ${version}`}
      style={{
        marginLeft: '0.4rem',
        padding: '0.05rem 0.35rem',
        fontSize: '0.7rem',
        lineHeight: 1.2,
        verticalAlign: 'middle',
        color: 'var(--ifm-color-emphasis-600)',
        backgroundColor: 'transparent',
        border: '1px solid var(--ifm-color-emphasis-300)',
        borderRadius: 'var(--ifm-global-radius)',
        cursor: 'pointer',
      }}
    >
      ⓘ
    </button>
  );
}
