<script lang="ts">
  type IconName =
    | 'map'
    | 'search'
    | 'herbier'
    | 'book'
    | 'basket'
    | 'gear'
    | 'leaf'
    | 'feather'
    | 'bug'
    | 'coin'
    | 'sparkle'
    | 'arrow-left'
    | 'lock'
    | 'upload'
    | 'download'
    | 'check'
    | 'folder'
    | 'box'
    | 'compass'
    | 'binoculars';

  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.7"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#if name === 'map'}
    <path d="M3 5.5 9 3.5l6 2 6-2v15l-6 2-6-2-6 2z" />
    <path d="M9 3.5v15M15 5.5v15" stroke-dasharray="2 2.5" />
    <circle cx="12" cy="10.5" r="1.4" fill="currentColor" stroke="none" />
  {:else if name === 'search'}
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 21 21" />
  {:else if name === 'herbier'}
    <path d="M4 4.5h11a3 3 0 0 1 3 3V20H7a3 3 0 0 1-3-3z" />
    <path d="M18 7.5h2V20h-2" />
    <path d="M9 8c3 0 4.5 1.8 4.5 4.5-3 0-4.5-1.8-4.5-4.5z" />
    <path d="M9 16.2c2.2 0 3.3 1.2 3.3 3.1" />
  {:else if name === 'book'}
    <path d="M12 6.2c-1.8-1.4-4-2-6.5-2S3 4.8 3 4.8v14s2-.6 2.5-.6c2.5 0 4.7.6 6.5 2 1.8-1.4 4-2 6.5-2 .5 0 2.5.6 2.5.6v-14S19.5 4.2 18.5 4.2c-2.5 0-4.7.6-6.5 2z" />
    <path d="M12 6.2V20.2" />
  {:else if name === 'basket'}
    <path d="M5 9h14l-1.6 10.2a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8z" />
    <path d="M8.5 9 10 4.5h4L15.5 9" />
    <path d="M10 12.5v4.5M14 12.5v4.5" />
  {:else if name === 'gear'}
    <circle cx="12" cy="12" r="3.1" />
    <path d="M12 3.5v2.4M12 18.1v2.4M20.5 12h-2.4M5.9 12H3.5M17.7 6.3l-1.7 1.7M8 16l-1.7 1.7M17.7 17.7 16 16M8 8 6.3 6.3" />
  {:else if name === 'leaf'}
    <path d="M12 3 Q20 9 12 21 Q4 9 12 3 Z" />
    <path d="M12 20V6" />
  {:else if name === 'feather'}
    <path d="M12.5 3 Q19 7.5 12.5 21 Q6 7.5 12.5 3 Z" transform="rotate(28 12 12)" />
    <path d="M12.5 20V5" transform="rotate(28 12 12)" />
  {:else if name === 'bug'}
    <ellipse cx="12" cy="13" rx="5.2" ry="6.5" />
    <path d="M12 6.5V19.5" />
    <path d="M9.5 4.5 12 6.5l2.5-2M6.7 10h1.6M6.7 13h1.6M6.7 16h1.6M15.7 10h1.6M15.7 13h1.6M15.7 16h1.6" />
  {:else if name === 'coin'}
    <circle cx="12" cy="12" r="8.2" />
    <path d="M9.3 14.3c.4 1 1.3 1.6 2.6 1.6 1.7 0 2.8-.9 2.8-2.1 0-3-5.6-1.4-5.6-4.3 0-1.2 1.1-2.1 2.8-2.1 1.3 0 2.2.6 2.6 1.6M12 6.6v1.1M12 16.3v1.1" />
  {:else if name === 'sparkle'}
    <path d="M12 2.5c.6 3.6 2 5.4 5.9 6-3.9.6-5.3 2.4-5.9 6-.6-3.6-2-5.4-5.9-6 3.9-.6 5.3-2.4 5.9-6z" />
    <path d="M18.5 15.5c.3 1.6.9 2.4 2.6 2.7-1.7.3-2.3 1.1-2.6 2.7-.3-1.6-.9-2.4-2.6-2.7 1.7-.3 2.3-1.1 2.6-2.7z" />
  {:else if name === 'arrow-left'}
    <path d="M19 12H5M11 18l-6-6 6-6" />
  {:else if name === 'lock'}
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  {:else if name === 'upload'}
    <path d="M12 16V4.5M7.5 9 12 4.5 16.5 9" />
    <path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
  {:else if name === 'download'}
    <path d="M12 4.5V16M7.5 11.5 12 16l4.5-4.5" />
    <path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
  {:else if name === 'check'}
    <path d="M5 13l4 4L19 7" />
  {:else if name === 'folder'}
    <path d="M3.5 6.5h5.8l1.8 2h9.4v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1z" />
  {:else if name === 'box'}
    <rect x="4" y="5.5" width="16" height="13" rx="1.4" />
    <path d="M4 12h16M12 5.5V18.5" />
    <circle cx="8" cy="8.7" r="0.6" fill="currentColor" stroke="none" />
    <circle cx="16" cy="15" r="0.6" fill="currentColor" stroke="none" />
  {:else if name === 'compass'}
    <circle cx="12" cy="12" r="8.5" />
    <path d="m14.8 9.2-1.6 4.4-4.4 1.6 1.6-4.4z" />
  {:else if name === 'binoculars'}
    <path d="M9 8.5V6a1.5 1.5 0 0 1 3 0v1" />
    <path d="M12 7h0a1.5 1.5 0 0 1 3 0v1.5" />
    <circle cx="7.5" cy="14.5" r="3.5" />
    <circle cx="16.5" cy="14.5" r="3.5" />
    <path d="M11 13.5h2" />
  {/if}
</svg>
