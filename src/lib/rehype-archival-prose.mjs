import { visit } from 'unist-util-visit';

function svgEl(tag, attrs, children = []) {
  return {
    type: 'element',
    tagName: tag,
    properties: attrs,
    children,
  };
}

function buildDividerNode() {
  const persianStar = svgEl(
    'svg',
    {
      className: ['w-4', 'h-4', 'shrink-0', 'motif-icon', 'motif-persian'],
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '1.4',
      ariaHidden: 'true',
    },
    [
      svgEl('rect', { x: '6', y: '6', width: '12', height: '12' }),
      svgEl('rect', {
        x: '6',
        y: '6',
        width: '12',
        height: '12',
        transform: 'rotate(45 12 12)',
      }),
    ],
  );

  const tibetanKnot = svgEl(
    'svg',
    {
      className: ['w-5', 'h-4', 'shrink-0', 'motif-icon', 'motif-tibetan'],
      viewBox: '0 0 28 20',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '1.4',
      ariaHidden: 'true',
    },
    [
      svgEl('rect', { x: '3', y: '5', width: '10', height: '10', transform: 'rotate(45 8 10)' }),
      svgEl('rect', { x: '15', y: '5', width: '10', height: '10', transform: 'rotate(45 20 10)' }),
      svgEl('circle', { cx: '14', cy: '10', r: '1.5', fill: 'currentColor' }),
    ],
  );

  const fourPoint = svgEl(
    'svg',
    {
      className: ['w-4', 'h-4', 'shrink-0', 'motif-icon', 'motif-fourpoint'],
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '1.5',
      ariaHidden: 'true',
    },
    [
      svgEl('path', {
        d: 'M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z',
      }),
    ],
  );

  return svgEl(
    'div',
    {
      className: ['persian-divider', 'py-gutter-sm', 'flex', 'items-center', 'gap-gutter-md', 'text-secondary'],
      ariaHidden: 'true',
    },
    [
      svgEl('div', { className: ['h-px', 'flex-1', 'bg-outline-variant'] }),
      persianStar,
      tibetanKnot,
      fourPoint,
      svgEl('div', { className: ['h-px', 'flex-1', 'bg-outline-variant'] }),
    ],
  );
}

function buildCodeFrame(preNode) {
  const rawLang =
    preNode.properties?.dataLanguage ??
    preNode.properties?.['data-language'] ??
    'TEXT';
  const langLabel = String(rawLang || 'TEXT').toUpperCase();

  return svgEl(
    'div',
    {
      className: [
        'code-frame',
        'rounded',
        'bg-surface-container-low',
        'border',
        'border-outline-variant',
        'p-gutter-md',
        'flex',
        'flex-col',
        'gap-gutter-xs',
      ],
    },
    [
      svgEl(
        'div',
        {
          className: [
            'flex',
            'items-center',
            'justify-between',
            'gap-gutter-sm',
            'border-b',
            'border-outline-variant',
            'pb-gutter-xs',
          ],
        },
        [
          svgEl(
            'span',
            { className: ['font-label', 'text-label-md', 'text-on-surface-variant', 'uppercase'] },
            [{ type: 'text', value: langLabel }],
          ),
          svgEl(
            'button',
            {
              type: 'button',
              className: [
                'code-copy-btn',
                'keycap',
                'inline-flex',
                'items-center',
                'px-gutter-sm',
                'py-0.5',
                'rounded-sm',
                'bg-surface-container',
                'text-secondary',
                'border',
                'border-outline-variant',
                'font-label',
                'text-label-sm',
                'cursor-pointer',
                'hover:text-primary',
                'hover:bg-surface-container-high',
              ],
              dataCopyCode: 'true',
            },
            [{ type: 'text', value: 'COPY' }],
          ),
        ],
      ),
      preNode,
    ],
  );
}

export function rehypeArchivalProse() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;

      if (node.tagName === 'hr') {
        parent.children[index] = buildDividerNode();
        return;
      }

      if (node.tagName === 'pre') {
        const classes = Array.isArray(node.properties?.className)
          ? node.properties.className
          : [];
        const isAlreadyWrapped =
          parent.type === 'element' &&
          Array.isArray(parent.properties?.className) &&
          parent.properties.className.includes('code-frame');

        if (!isAlreadyWrapped && (classes.includes('astro-code') || classes.length > 0 || node.children?.length)) {
          parent.children[index] = buildCodeFrame(node);
        }
      }
    });
  };
}
