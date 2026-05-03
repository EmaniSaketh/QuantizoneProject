import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { templateApi } from '../../../shared/api';
import { useUIStore, useWorkflowStore } from '../../../shared/stores';
import type { Template, TemplateCategory } from '../../../shared/types';

const CATEGORIES: { value: TemplateCategory | 'all' | 'favorites'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'favorites', label: '★ Favorites' },
  { value: 'real-estate', label: 'Real Estate' },
  { value: 'e-commerce', label: 'E-Commerce' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'legal', label: 'Legal' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'hr', label: 'HR' },
  { value: 'finance', label: 'Finance' },
];

function useDebounced<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function TemplateCard({
  template,
  isFav,
  onFav,
  onPreview,
  onDeploy,
  view,
}: {
  template: Template;
  isFav: boolean;
  onFav: () => void;
  onPreview: () => void;
  onDeploy: () => void;
  view: 'grid' | 'list';
}) {
  if (view === 'list') {
    return (
      <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
        <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-medium capitalize whitespace-nowrap">
          {template.category.replace('-', ' ')}
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 truncate">{template.name}</h3>
          <p className="text-xs text-gray-500 truncate">{template.description}</p>
        </div>
        <div className="text-xs text-gray-400 whitespace-nowrap">
          {template.executionCount.toLocaleString()} uses · {template.confidenceScore}%
        </div>
        <button onClick={onFav} className="text-lg leading-none">{isFav ? '★' : '☆'}</button>
        <button
          onClick={onPreview}
          className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Preview
        </button>
        <button
          onClick={onDeploy}
          className="text-xs px-3 py-1.5 bg-primary text-white rounded-lg hover:opacity-90 font-medium"
        >
          Use
        </button>
      </div>
    );
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-medium capitalize">
          {template.category.replace('-', ' ')}
        </span>
        <button onClick={onFav} className="text-lg leading-none">{isFav ? '★' : '☆'}</button>
      </div>
      <h3 className="font-semibold text-gray-800 mb-1">{template.name}</h3>
      <p className="text-sm text-gray-500 mb-3 line-clamp-2 flex-1">{template.description}</p>
      <div className="flex flex-wrap gap-1 mb-3">
        {template.tags.map((t) => (
          <span key={t} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">{t}</span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-400">
          {template.executionCount.toLocaleString()} uses · {template.confidenceScore}%
        </div>
        <div className="flex gap-1">
          <button onClick={onPreview} className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg hover:bg-gray-50">
            Preview
          </button>
          <button onClick={onDeploy} className="text-xs px-3 py-1 bg-primary text-white rounded-lg hover:opacity-90 font-medium">
            Use
          </button>
        </div>
      </div>
    </div>
  );
}

function PreviewModal({ template, isFav, onFav, onDeploy, onClose }: {
  template: Template; isFav: boolean; onFav: () => void; onDeploy: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-medium capitalize">
              {template.category.replace('-', ' ')}
            </span>
            <h2 className="text-xl font-semibold text-gray-800 mt-2">{template.name}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl">×</button>
        </div>
        <p className="text-sm text-gray-600 mb-4">{template.description}</p>

        <div className="grid grid-cols-3 gap-3 mb-4 text-center">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-400 uppercase">Uses</p>
            <p className="font-semibold text-gray-800">{template.executionCount.toLocaleString()}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-400 uppercase">Accuracy</p>
            <p className="font-semibold text-gray-800">{template.confidenceScore}%</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-400 uppercase">Steps</p>
            <p className="font-semibold text-gray-800">{template.nodes.length || 4}</p>
          </div>
        </div>

        <p className="text-xs text-gray-400 uppercase mb-2">Tags</p>
        <div className="flex flex-wrap gap-1 mb-5">
          {template.tags.map((t) => (
            <span key={t} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{t}</span>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <button onClick={onFav} className="text-sm text-gray-500 hover:text-amber-500">
            {isFav ? '★ Favorited' : '☆ Add to favorites'}
          </button>
          <div className="flex gap-2">
            <button onClick={onClose} className="text-sm px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={onDeploy} className="text-sm px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 font-medium">
              Use Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TemplateGallery() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<TemplateCategory | 'all' | 'favorites'>('all');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const debouncedSearch = useDebounced(search, 300);

  const { templateView, setTemplateView, favoriteTemplateIds, toggleFavorite } = useUIStore();
  const { setNodes, setEdges } = useWorkflowStore();
  const navigate = useNavigate();

  const apiCategory = category === 'favorites' ? undefined : category === 'all' ? undefined : category;

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['templates', apiCategory, debouncedSearch],
    queryFn: () => templateApi.list({ category: apiCategory, search: debouncedSearch }),
  });

  const filtered = useMemo(() => {
    if (category === 'favorites') {
      return templates.filter((t) => favoriteTemplateIds.includes(t.id));
    }
    return templates;
  }, [templates, category, favoriteTemplateIds]);

  const previewTemplate = previewId ? templates.find((t) => t.id === previewId) ?? null : null;

  const deployMutation = useMutation({
    mutationFn: (id: string) => templateApi.deploy(id),
    onSuccess: (_data, id) => {
      const tpl = templates.find((t) => t.id === id);
      if (tpl) {
        // Generate sample nodes for the template
        setNodes([
          { id: 'n1', type: 'trigger', position: { x: 250, y: 40 }, data: { label: tpl.name + ' trigger', type: 'trigger', config: {} } },
          { id: 'n2', type: 'action', position: { x: 250, y: 180 }, data: { label: 'Step 1', type: 'action', config: {} } },
          { id: 'n3', type: 'delay', position: { x: 250, y: 320 }, data: { label: 'Wait', type: 'delay', config: {} } },
          { id: 'n4', type: 'action', position: { x: 250, y: 460 }, data: { label: 'Step 2', type: 'action', config: {} } },
        ]);
        setEdges([
          { id: 'e1', source: 'n1', target: 'n2' },
          { id: 'e2', source: 'n2', target: 'n3' },
          { id: 'e3', source: 'n3', target: 'n4' },
        ]);
      }
      setPreviewId(null);
      navigate('/');
    },
  });

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-semibold text-gray-800">Template Gallery</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{filtered.length} templates</span>
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setTemplateView('grid')}
              className={`px-2 py-1 rounded text-sm ${templateView === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'}`}
              title="Grid view"
            >▦</button>
            <button
              onClick={() => setTemplateView('list')}
              className={`px-2 py-1 rounded text-sm ${templateView === 'list' ? 'bg-white shadow-sm' : 'text-gray-500'}`}
              title="List view"
            >☰</button>
          </div>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search templates… (debounced)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-primary/30"
      />

      <div className="flex gap-2 flex-wrap mb-5">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
              category === c.value
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading && <div className="py-8 text-center text-gray-400 text-sm">Loading templates…</div>}

      {!isLoading && (
        <div className={templateView === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-2'}>
          {filtered.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              view={templateView}
              isFav={favoriteTemplateIds.includes(t.id)}
              onFav={() => toggleFavorite(t.id)}
              onPreview={() => setPreviewId(t.id)}
              onDeploy={() => deployMutation.mutate(t.id)}
            />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">📭</div>
          <p>No templates found{debouncedSearch ? ` for "${debouncedSearch}"` : ''}</p>
        </div>
      )}

      {previewTemplate && (
        <PreviewModal
          template={previewTemplate}
          isFav={favoriteTemplateIds.includes(previewTemplate.id)}
          onFav={() => toggleFavorite(previewTemplate.id)}
          onDeploy={() => deployMutation.mutate(previewTemplate.id)}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
}
