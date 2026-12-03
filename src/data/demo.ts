import type { DemoExample } from '@/types/demo'

export const DEMO_DISCLAIMER =
  'Contoh ini terbatas pada method store(). Kode, feedback, dan skor sudah disiapkan untuk ilustrasi. Simulasi berjalan di browser tanpa inferensi AI, evaluasi kode aktual, atau eksekusi PHP.'

interface ExampleDefinition {
  id: DemoExample['id']
  name: string
  description: string
  model: string
  record: string
  rules: Record<string, string>
}

function createExample({
  id,
  name,
  description,
  model,
  record,
  rules,
}: ExampleDefinition): DemoExample {
  const controller = model + 'Controller'
  const wrapController = (method: string) => `<?php

namespace App\\Http\\Controllers;

use App\\Models\\${model};
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;

class ${controller} extends Controller
{
    public function store(Request $request): JsonResponse
    {
${method}
    }
}
`
  const validation = Object.entries(rules)
    .map(([field, rule]) => `            '${field}' => '${rule}',`)
    .join('\n')

  return {
    id,
    name,
    description,
    filename: `${controller}.php`,
    originalCode: wrapController(`        $${record} = ${model}::create($request->all());

        return response()->json($${record});`),
    revisedCode: wrapController(`        $validated = $request->validate([
${validation}
        ]);

        $${record} = ${model}::create($validated);

        return response()->json($${record}, 201);`),
    feedback: [
      {
        id: 'input-validation',
        rule: 'Input Validation',
        category: 'Request',
        severity: 'High',
        status: 'Improved',
        finding: '$request->all() meneruskan seluruh payload tanpa validasi eksplisit.',
        recommendation: `Validasi ${Object.keys(rules).join(', ')} dengan $request->validate(), lalu teruskan $validated ke create().`,
      },
      {
        id: 'http-status-code',
        rule: 'HTTP Status Code',
        category: 'HTTP',
        severity: 'Medium',
        status: 'Improved',
        finding: 'Respons JSON memakai status default 200 setelah resource dibuat.',
        recommendation: 'Tetapkan HTTP 201 Created pada respons sukses dari store().',
      },
      {
        id: 'json-response',
        rule: 'JSON Response',
        category: 'Response',
        severity: 'Low',
        status: 'Passed',
        finding: 'Controller sudah mengembalikan resource yang dibuat sebagai JSON.',
        recommendation: 'Pertahankan response()->json() dalam revisi.',
      },
    ],
  }
}

export const DEMO_EXAMPLES = [
  createExample({
    id: 'products',
    name: 'Products Controller',
    description: 'Menyimpan nama dan harga produk baru.',
    model: 'Product',
    record: 'product',
    rules: { name: 'required|string|max:255', price: 'required|numeric|min:0' },
  }),
  createExample({
    id: 'books',
    name: 'Books Controller',
    description: 'Menyimpan judul, penulis, dan ISBN buku.',
    model: 'Book',
    record: 'book',
    rules: {
      title: 'required|string|max:255',
      author: 'required|string|max:255',
      isbn: 'required|digits:13',
    },
  }),
  createExample({
    id: 'inventory',
    name: 'Inventory Controller',
    description: 'Menyimpan SKU, jumlah stok, dan lokasi penyimpanan.',
    model: 'Inventory',
    record: 'item',
    rules: {
      sku: 'required|string|max:64',
      quantity: 'required|integer|min:0',
      location: 'required|string|max:120',
    },
  }),
] as const
