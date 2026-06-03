import { ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Tool } from '../../data/tools';
import { getToolCategory, getToolRoute } from '../../utils/toolPlatform';

export default function AssistantToolSuggestionCard({ tool }: { tool: Tool }) {
  const { darkMode, navigateToTool } = useApp();
  const category = getToolCategory(tool);

  return (
    <article className={`assistant-tool-card ${darkMode ? 'assistant-tool-card--dark' : ''}`}>
      <div className="assistant-tool-card__icon" aria-hidden="true">{tool.icon || 'AI'}</div>
      <div className="min-w-0 flex-1">
        <h4>{tool.name}</h4>
        <p>{tool.shortDescription || tool.description}</p>
        <span>{category?.name || tool.category}</span>
      </div>
      <button
        type="button"
        onClick={() => navigateToTool(tool.id)}
        className="assistant-tool-card__button"
        aria-label={`Open ${tool.name}`}
        title={getToolRoute(tool)}
      >
        <ExternalLink className="h-3.5 w-3.5" />
      </button>
    </article>
  );
}
