import {
  GraphData,
  GraphLink,
  GraphNode,
  VaultFolder,
  VaultNote,
} from '@/shared/model/types/vault';

export function getLocalGraph(
  rawGraph: GraphData,
  currentNote: VaultNote,
  backlinks: Array<Pick<VaultNote, 'id'>>
): { nodes: GraphNode[]; links: GraphLink[] } {
  if (!rawGraph || !currentNote) {
    return { nodes: [], links: [] };
  }

  const connectedIds = new Set<string>([currentNote.id]);

  for (const linkId of currentNote.outgoingLinks || []) {
    connectedIds.add(linkId);
  }

  for (const backlink of backlinks || []) {
    connectedIds.add(backlink.id);
  }

  const localNodes = rawGraph.nodes
    .filter(node => connectedIds.has(node.id))
    .map(node => ({
      ...node,
      val: node.id === currentNote.id ? 8 : node.size || 1,
      isFolder: false,
      isCenter: node.id === currentNote.id,
    }));

  const localLinks = rawGraph.links.filter(link => {
    const sourceId = typeof link.source === 'object' ? (link.source as GraphNode).id : link.source;
    const targetId = typeof link.target === 'object' ? (link.target as GraphNode).id : link.target;
    return connectedIds.has(sourceId) && connectedIds.has(targetId);
  });

  return { nodes: localNodes, links: localLinks };
}

interface FolderIndex {
  folder: VaultFolder;
  parent?: FolderIndex;
  count: number;
  preview: GraphNode[];
  direct: GraphNode[];
}

const CHILD_PREVIEW = 30;
const DIRECT_PREVIEW = 50;

/** 원본 순서가 노트 표시 순서다. 자식 폴더를 합칠 때도 이 순서를 지킨다. */
export function createVaultGraphSelector(raw: GraphData, folders: VaultFolder[]) {
  const byId = new Map<string, FolderIndex>();
  function index(folder: VaultFolder, parent?: FolderIndex) {
    const entry: FolderIndex = { folder, parent, count: 0, preview: [], direct: [] };
    byId.set(folder.id, entry);
    for (const child of folder.children ?? []) index(child, entry);
  }
  const roots = folders.filter(folder => !folder.parent);
  for (const folder of roots) index(folder);

  for (const node of raw.nodes) {
    if (!node.folderId) continue;
    const owner = byId.get(node.folderId);
    if (!owner) continue;
    if (owner.direct.length < DIRECT_PREVIEW) owner.direct.push(node);
    for (let part: FolderIndex | undefined = owner; part; part = part.parent) {
      part.count++;
      if (part.preview.length < CHILD_PREVIEW) part.preview.push(node);
    }
  }
  return (folderId: string | null): GraphData => {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    if (folderId === null) {
      for (const root of roots) {
        const count = byId.get(root.id)?.count;
        if (!count) continue;
        nodes.push(createFolderNode(root.id, root.name, root.id, count, 12, 50, 8, 5));
        for (const child of root.children ?? []) {
          const count = byId.get(child.id)?.count;
          if (!count) continue;
          nodes.push(createFolderNode(child.id, child.name, root.id, count, 8, 35, 6, 3));
          links.push({ source: root.id, target: child.id });
        }
      }
      return { nodes, links };
    }
    const current = byId.get(folderId);
    if (!current?.count) return { nodes, links };

    const visible = new Set<string>([folderId]);
    function addNote(note: GraphNode, source: string) {
      if (visible.has(note.id)) return;
      nodes.push({ ...note, val: Math.max(4, (note.size || 1) + 3), isFolder: false });
      visible.add(note.id);
      links.push({ source, target: note.id });
    }
    nodes.push(
      createFolderNode(folderId, current.folder.name, folderId, current.count, 20, 50, 7, 5)
    );
    for (const child of current.folder.children ?? []) {
      const branch = byId.get(child.id);
      if (!branch?.count) continue;
      nodes.push(createFolderNode(child.id, child.name, folderId, branch.count, 10, 30, 5, 3));
      visible.add(child.id);
      links.push({ source: folderId, target: child.id });
      for (const note of branch.preview) addNote(note, child.id);
    }
    for (const note of current.direct) addNote(note, folderId);
    for (const link of raw.links) {
      const source = typeof link.source === 'object' ? link.source.id : link.source;
      const target = typeof link.target === 'object' ? link.target.id : link.target;
      if (visible.has(source) && visible.has(target)) links.push({ source, target });
    }
    return { nodes, links };
  };
}

function createFolderNode(
  id: string,
  name: string,
  folderId: string,
  noteCount: number,
  min: number,
  max: number,
  multiplier: number,
  offset: number
): GraphNode {
  return {
    id,
    name,
    slug: '',
    size: 0,
    val: Math.min(max, Math.max(min, Math.log(noteCount + 1) * multiplier + offset)),
    folderId,
    isFolder: true,
  };
}
