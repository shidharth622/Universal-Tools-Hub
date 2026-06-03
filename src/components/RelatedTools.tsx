import { useApp } from '../context/AppContext';
import type { Tool } from '../data/tools';
import ToolCard from './ToolCard';

export default function RelatedTools({ title = 'Related tools', tools }: { title?: string; tools: Tool[] }) {
  const { darkMode } = useApp();
  if (!tools.length) return null;
  return (
    <section className="mt-8" aria-labelledby="related-tools-heading">
      <h2 id="related-tools-heading" className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {tools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
      </div>
    </section>
  );
}

