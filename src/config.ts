import type { MaterialKey, ConfigState } from './types';

export const CONFIG = {
  modelUrl: 'https://3d.veay.net/models/wheelchair.glb',
  background: 0xe8f1f1,

  defaults: {
    frame: '#2C2C2C',
    seat: '#1A1A1A',
    rim: '#C0C0C0',
    material: 'matte' as MaterialKey,
  } satisfies ConfigState,

  groups: {
    frame: ['#2C2C2C', '#C0C0C0', '#3D93A3', '#1B4D7A', '#8B1A1A', '#D4A843', '#2D5A3D', '#F5F5F5'],
    seat:  ['#1A1A1A', '#2C2C2C', '#6F6F6E', '#3D93A3', '#1B4D7A', '#8B1A1A', '#2D5A3D', '#F5F5F5'],
    rim:   ['#C0C0C0', '#2D2D2D', '#1A1A1A', '#D4A843', '#3D93A3', '#FFFFFF'],
  } as Record<string, string[]>,

  names: {
    '#2C2C2C': 'Mat Siyah',
    '#C0C0C0': 'Gümüş',
    '#3D93A3': 'Tayamed Teal',
    '#1B4D7A': 'Koyu Mavi',
    '#8B1A1A': 'Bordo',
    '#D4A843': 'Altın',
    '#2D5A3D': 'Orman Yeşili',
    '#F5F5F5': 'Beyaz',
    '#1A1A1A': 'Siyah',
    '#6F6F6E': 'Gri',
    '#2D2D2D': 'Antrasit',
    '#FFFFFF': 'Beyaz',
  } as Record<string, string>,

  materials: {
    matte:    { label: 'Mat',     metalness: 0.05, roughness: 0.75 },
    metallic: { label: 'Metalik', metalness: 0.80, roughness: 0.15 },
    glossy:   { label: 'Parlak',  metalness: 0.40, roughness: 0.08 },
  } as Record<MaterialKey, { label: string; metalness: number; roughness: number }>,

  categories: [
    { key: 'frame',    patterns: ['frame', 'body', 'chassis', 'structure', 'tube', 'pipe', 'bar', 'rod', 'metal'] },
    { key: 'seat',     patterns: ['seat', 'cushion', 'pad', 'sit', 'fabric', 'upholstery'] },
    { key: 'backrest', patterns: ['back', 'backrest', 'support', 'lumbar'] },
    { key: 'wheel',    patterns: ['wheel', 'tire', 'tyre'] },
    { key: 'rim',      patterns: ['rim', 'hub', 'spoke'] },
    { key: 'armrest',  patterns: ['arm', 'armrest', 'handle'] },
    { key: 'footrest', patterns: ['foot', 'footrest', 'leg', 'pedal'] },
    { key: 'caster',   patterns: ['caster', 'castor', 'small_wheel'] },
  ],
};
