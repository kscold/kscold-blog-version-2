// entities/vault 슬라이스 퍼블릭 API
export * from './api/useVault';
export * from './api/useVaultComments';
export * from './lib/vault-utils';
export * from './lib/vaultLegacySlug';
export * from './lib/vaultMergedNotes';
export * from './lib/vaultWikiLinks';
export * from './ui/VaultNoteContent';
export * from './ui/BacklinkList';

// FSD public API 보강
export {
  useAllVaultNotes,
  useVaultBacklinks,
  useVaultFolders,
  useVaultGraph,
  useVaultNote,
  useVaultNoteById,
  useVaultNotes,
  useVaultStats,
  useVaultTitleIndex,
} from './api/useVault';
export { useVaultComments } from './api/useVaultComments';
export { buildFolderColorMap, createVaultGraphSelector, getLocalGraph } from './lib/vault-utils';
export { findCurrentVaultSlug } from './lib/vaultLegacySlug';
export { findMergedVaultNoteTarget } from './lib/vaultMergedNotes';
export {
  buildVaultTitleSlugMap,
  extractVaultWikiLinkTitles,
  processVaultNoteContent,
} from './lib/vaultWikiLinks';
export { BacklinkList } from './ui/BacklinkList';
export { VaultNoteContent } from './ui/VaultNoteContent';
