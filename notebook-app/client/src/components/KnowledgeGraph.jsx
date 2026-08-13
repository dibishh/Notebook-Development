import React, { useEffect, useMemo, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../services/api.js';

// Simple radial layout since we don't have a physics engine dependency.
const layoutNodes = (nodes) => {
  const radius = Math.max(180, nodes.length * 18);
  const center = { x: 400, y: 300 };
  return nodes.map((n, i) => {
    const angle = (2 * Math.PI * i) / Math.max(nodes.length, 1);
    return {
      id: n.id,
      data: { label: n.label },
      position: {
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle),
      },
      style: {
        borderRadius: 10,
        border: '1px solid #c7d2fe',
        background: '#eef2ff',
        padding: 8,
        fontSize: 12,
      },
    };
  });
};

export default function KnowledgeGraph() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/notes/graph');
        setNodes(layoutNodes(data.nodes));
        setEdges(
          data.links.map((l, i) => ({
            id: `e${i}`,
            source: l.source,
            target: l.target,
            animated: true,
            style: { stroke: '#a5b4fc' },
          }))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load knowledge graph');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="flex flex-1 items-center justify-center text-gray-400">Loading graph...</div>;
  if (error) return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>;
  if (!nodes.length)
    return (
      <div className="flex flex-1 items-center justify-center text-gray-400">
        No notes yet. Link notes with [[Note Title]] syntax to see connections here.
      </div>
    );

  return (
    <div className="flex-1">
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
