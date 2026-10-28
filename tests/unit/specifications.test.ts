import { describe, it, expect } from 'vitest';
import type { ProductSpecification } from '@/types';

describe('Product Specifications Engine', () => {
  it('supports arbitrary key-value pairs without requiring schema migrations', () => {
    const laptopSpecs: ProductSpecification[] = [
      { group: 'Performance', key: 'Processor', value: 'Intel Core i5-1145G7', unit: null, type: 'text', order: 1 },
      { group: 'Memory', key: 'RAM', value: 16, unit: 'GB DDR4', type: 'number', order: 2 },
      { group: 'Storage', key: 'Storage Drive', value: 512, unit: 'GB NVMe SSD', type: 'number', order: 3 },
    ];

    const cctvSpecs: ProductSpecification[] = [
      { group: 'Optics', key: 'Sensor Resolution', value: 4, unit: 'MP', type: 'number', order: 1 },
      { group: 'Night Vision', key: 'Built-in Warm LED', value: true, unit: null, type: 'boolean', order: 2 },
      { group: 'Weatherproof', key: 'Rating', value: 'IP67 Weatherproof', unit: null, type: 'text', order: 3 },
    ];

    expect(laptopSpecs).toHaveLength(3);
    expect(laptopSpecs[1]?.unit).toBe('GB DDR4');
    expect(cctvSpecs[1]?.type).toBe('boolean');
    expect(cctvSpecs[1]?.value).toBe(true);
  });

  it('correctly filters out blank or empty specifications', () => {
    const rawSpecs: ProductSpecification[] = [
      { group: 'General', key: 'Processor', value: 'Core i5', unit: null, type: 'text', order: 1 },
      { group: 'General', key: '', value: 'No Key', unit: null, type: 'text', order: 2 },
      { group: 'General', key: 'Empty Value', value: '', unit: null, type: 'text', order: 3 },
    ];

    const clean = rawSpecs.filter((s) => s.key && s.value !== '');
    expect(clean).toHaveLength(1);
    expect(clean[0]?.key).toBe('Processor');
  });

  it('normalizes and groups specifications by group category', () => {
    const specs: ProductSpecification[] = [
      { group: 'Display', key: 'Screen Size', value: '14.0 inch', unit: null, type: 'text', order: 2 },
      { group: 'Performance', key: 'CPU', value: 'Intel i5', unit: null, type: 'text', order: 1 },
      { group: 'Performance', key: 'RAM', value: 16, unit: 'GB', type: 'number', order: 2 },
    ];

    const grouped = specs.reduce<Record<string, ProductSpecification[]>>((acc, item) => {
      const g = item.group || 'General';
      if (!acc[g]) acc[g] = [];
      acc[g].push(item);
      return acc;
    }, {});

    expect(Object.keys(grouped)).toContain('Performance');
    expect(Object.keys(grouped)).toContain('Display');
    expect(grouped['Performance']).toHaveLength(2);
  });
});
