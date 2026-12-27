import { SKIP, visit } from 'unist-util-visit';

/** Tabelas com rolagem própria e um link "#" em cada título com id. */
export default function rehypeGdsh() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'table' && parent) {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table'], tabIndex: 0, role: 'region', ariaLabel: 'Tabela' },
          children: [node],
        };
        return SKIP;
      }
      if (/^h[2-6]$/.test(node.tagName) && node.properties.id && node.properties.id !== 'footnote-label') {
        node.children.unshift({
          type: 'element',
          tagName: 'a',
          properties: { className: ['anchor'], href: `#${node.properties.id}`, ariaLabel: 'Link para esta parte', dataPagefindIgnore: '' },
          children: [{ type: 'text', value: '#' }],
        });
      }
    });
  };
}
