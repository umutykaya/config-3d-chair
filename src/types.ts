export type MaterialKey = 'matte' | 'metallic' | 'glossy';

export interface ConfigState {
  frame: string;
  seat: string;
  rim: string;
  material: MaterialKey;
}
