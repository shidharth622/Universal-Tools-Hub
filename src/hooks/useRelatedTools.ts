import { useMemo } from 'react';
import { tools, type Tool } from '../data/tools';
import { getRelatedToolsByMetadata } from '../utils/toolPlatform';
import { toolRelationshipRules } from '../config/toolRelationshipRules';

function uniqueTools(candidates: Tool[]) {
  return candidates.filter((tool, index, list) => index === list.findIndex(item => item.id === tool.id));
}

export function getExistingRelatedTools(tool?: Tool, limit = 5) {
  if (!tool) return [];
  const rule = toolRelationshipRules[tool.id];
  const configured = (rule?.related || [])
    .map(id => tools.find(candidate => candidate.id === id || candidate.slug === id))
    .filter(Boolean) as Tool[];
  return uniqueTools([...configured, ...getRelatedToolsByMetadata(tool, limit + 4)]).filter(candidate => candidate.id !== tool.id).slice(0, limit);
}

export function useRelatedTools(tool?: Tool, limit = 5) {
  return useMemo(() => getExistingRelatedTools(tool, limit), [limit, tool]);
}
