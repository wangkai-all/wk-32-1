import { useEffect, useMemo, useRef } from 'react';
import type { DesignToken } from '@/types';
import { buildReferenceGraph } from '@/resolver/reference-resolver';
import { cn } from '@/lib/utils';

interface ReferenceGraphProps {
  tokens: DesignToken[];
}

interface Node {
  id: string;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  isColor: boolean;
  color?: string;
}

interface Edge {
  source: Node;
  target: Node;
}

export function ReferenceGraph({ tokens }: ReferenceGraphProps) {
  const { references, tokenByName } = useMemo(() => buildReferenceGraph(tokens), [tokens]);

  const svgRef = useRef<SVGSVGElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  const animRef = useRef<number>(0);

  const hasRefs = references.length > 0;

  useEffect(() => {
    if (!svgRef.current || !hasRefs) return;
    const width = svgRef.current.clientWidth;
    const height = 520;

    const tokenIdsWithRefs = new Set<string>();
    for (const r of references) {
      tokenIdsWithRefs.add(r.fromTokenId);
      tokenIdsWithRefs.add(r.toTokenId);
    }

    const nodes: Node[] = tokens
      .filter((t) => tokenIdsWithRefs.has(t.id))
      .slice(0, 60)
      .map((t, i, arr) => ({
        id: t.id,
        name: t.path[t.path.length - 1] ?? t.name,
        x: width / 2 + Math.cos((i / arr.length) * Math.PI * 2) * 140 + (Math.random() - 0.5) * 40,
        y: height / 2 + Math.sin((i / arr.length) * Math.PI * 2) * 140 + (Math.random() - 0.5) * 40,
        vx: 0,
        vy: 0,
        isColor: t.type === 'color',
        color: t.type === 'color' ? String(t.value) : undefined,
      }));

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const edges: Edge[] = [];
    for (const r of references) {
      const s = nodeById.get(r.fromTokenId);
      const t = nodeById.get(r.toTokenId);
      if (s && t) edges.push({ source: s, target: t });
    }

    nodesRef.current = nodes;
    edgesRef.current = edges;

    const svg = svgRef.current;
    const centerX = width / 2;
    const centerY = height / 2;

    const tick = () => {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy + 0.01;
          const force = 2000 / dist2;
          const fx = (dx / Math.sqrt(dist2)) * force;
          const fy = (dy / Math.sqrt(dist2)) * force;
          a.vx += fx;
          a.vy += fy;
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      for (const e of edges) {
        const dx = e.target.x - e.source.x;
        const dy = e.target.y - e.source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
        const target = 100;
        const force = (dist - target) * 0.02;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        e.source.vx += fx;
        e.source.vy += fy;
        e.target.vx -= fx;
        e.target.vy -= fy;
      }

      for (const n of nodes) {
        n.vx += (centerX - n.x) * 0.002;
        n.vy += (centerY - n.y) * 0.002;
        n.vx *= 0.85;
        n.vy *= 0.85;
        n.x += n.vx;
        n.y += n.vy;
        n.x = Math.max(20, Math.min(width - 20, n.x));
        n.y = Math.max(20, Math.min(height - 20, n.y));
      }

      const ns = svg.querySelectorAll<SVGElement>('.rg-node');
      for (let i = 0; i < ns.length; i++) {
        const n = nodes[i];
        if (n) ns[i].setAttribute('transform', `translate(${n.x}, ${n.y})`);
      }
      const ls = svg.querySelectorAll<SVGLineElement>('.rg-edge');
      for (let i = 0; i < ls.length; i++) {
        const e = edges[i];
        if (e) {
          ls[i].setAttribute('x1', String(e.source.x));
          ls[i].setAttribute('y1', String(e.source.y));
          ls[i].setAttribute('x2', String(e.target.x));
          ls[i].setAttribute('y2', String(e.target.y));
        }
      }

      animRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => cancelAnimationFrame(animRef.current);
  }, [hasRefs, references, tokens]);

  if (!hasRefs) {
    return (
      <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-16">
        暂无引用关系。请使用 <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">{'{token.name}'}</code> 语法在 Token 中引用其他 Token。
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden',
        'bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-950',
      )}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          引用关系图（力导向布局） — 共 {edgesRef.current.length || references.length} 条引用
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <Legend color="#6366F1" label="引用" />
          <Legend color="#10B981" label="颜色 Token" />
          <Legend color="#64748B" label="其他 Token" />
        </div>
      </div>
      <svg ref={svgRef} className="w-full" style={{ height: 520 }}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#6366F1" opacity="0.5" />
          </marker>
        </defs>
        {edgesRef.current.map((_, i) => (
          <line
            key={`e${i}`}
            className="rg-edge"
            stroke="#6366F1"
            strokeOpacity={0.35}
            strokeWidth={1.2}
            markerEnd="url(#arrow)"
          />
        ))}
        {edgesRef.current.length === 0 &&
          references.map((_, i) => <line key={`pe${i}`} className="rg-edge" stroke="#6366F1" strokeOpacity={0.3} strokeWidth={1} />)}
        {nodesRef.current.map((n) => (
          <g key={n.id} className="rg-node cursor-pointer">
            <circle
              r={n.isColor ? 14 : 10}
              fill={n.isColor ? n.color ?? '#64748B' : '#64748B'}
              stroke="white"
              strokeWidth={2}
              className="transition-all hover:r-16"
            />
            <text
              y={n.isColor ? 30 : 24}
              textAnchor="middle"
              className="fill-slate-600 dark:fill-slate-400 pointer-events-none select-none"
              fontSize={10}
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {n.name.length > 14 ? n.name.slice(0, 12) + '…' : n.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
