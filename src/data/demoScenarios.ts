import { EvidenceAnalysisResponse } from '@/types/project';

export interface DemoScenario {
  id: 'consistent' | 'discrepancy';
  label: string;
  subtitle: string;
  category: string;
  milestoneContext: string;
  budgetAllocation: number;
  previouslySpent: number;
  previewImageSvg: string;
  result: EvidenceAnalysisResponse;
}

function makeReceiptSvg(
  merchant: string,
  invoiceNo: string,
  date: string,
  line1: string,
  line2: string,
  subtotal: string,
  tax: string,
  total: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="320" viewBox="0 0 420 320">
    <rect width="420" height="320" fill="#FFFFFF" stroke="#E4E9E2" stroke-width="2"/>
    <rect width="420" height="48" fill="#153C2C"/>
    <text x="20" y="30" font-family="monospace" font-size="14" font-weight="bold" fill="#FFFFFF">${merchant}</text>
    <text x="20" y="76" font-family="monospace" font-size="11" fill="#727C74">RECEIPT #: ${invoiceNo}   DATE: ${date}</text>
    <line x1="20" y1="90" x2="400" y2="90" stroke="#E4E9E2"/>
    <text x="20" y="118" font-family="monospace" font-size="12" fill="#202923">${line1}</text>
    <text x="20" y="144" font-family="monospace" font-size="12" fill="#202923">${line2}</text>
    <line x1="20" y1="170" x2="400" y2="170" stroke="#E4E9E2"/>
    <text x="20" y="198" font-family="monospace" font-size="12" fill="#727C74">Subtotal: ${subtotal}</text>
    <text x="20" y="220" font-family="monospace" font-size="12" fill="#727C74">Tax:      ${tax}</text>
    <text x="20" y="252" font-family="monospace" font-size="16" font-weight="bold" fill="#153C2C">TOTAL:    ${total}</text>
    <rect x="20" y="274" width="380" height="28" rx="4" fill="#E9F4EC"/>
    <text x="32" y="292" font-family="monospace" font-size="11" fill="#153C2C">SAMPLE DEMONSTRATION RECEIPT (NOT REAL)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'consistent',
    label: 'Scenario A — Consistent Expense',
    subtitle: 'HDPE piping invoice ($480) within $500 sub-line budget',
    category: 'Equipment & Piping',
    milestoneContext: 'Clean Water for Goba · Milestone 3: Solar Pump & Piping Procurement',
    budgetAllocation: 500,
    previouslySpent: 0,
    previewImageSvg: makeReceiptSvg(
      'ADDIS PIPE & PUMP SUPPLY PLC',
      'INV-4082',
      '2026-11-20',
      '1. 600m 50mm HDPE Distribution Pipe ... $360.00',
      '2. 12x Brass Gate Valves .............. $100.00',
      '$460.00',
      '$20.00',
      '$480.00 USD'
    ),
    result: {
      mode: 'demo_simulated',
      document: {
        vendor: 'Addis Pipe & Pump Supply PLC',
        documentNumber: 'INV-4082',
        date: '2026-11-20',
        currency: 'USD',
        totalAmount: 480,
        tax: 20,
        category: 'Equipment & Piping',
        description: '600m 50mm HDPE distribution pipe and 12 brass gate valves',
        documentType: 'Commercial Invoice',
        readability: 'clear',
        readabilityIssues: [],
      },
      assessment: {
        status: 'consistent',
        summary:
          'Expense appears consistent with the stated budget. The document indicates a total of $480 against a $500 category allocation ($20 below allocation), and the line items align with water distribution piping.',
        budgetDifference: -20,
        budgetExceeded: false,
        categoryConsistency: 'Line items (HDPE pipe and brass valves) match Equipment & Piping.',
        projectRelevance: 'Directly relevant to Milestone 3 water distribution procurement.',
        potentialDuplicate: 'No duplicate invoice indicators detected in this demo check.',
        concerns: [],
        missingInformation: ['Signed delivery/warehouse receipt confirming physical arrival on site.'],
        recommendedQuestions: [
          'Has the site water committee logged receipt of all 600m of piping?',
        ],
        recommendations: [
          'Attach a signed delivery note alongside this invoice before marking Milestone 3 complete.',
        ],
      },
      disclaimer:
        'DEMO DATA — SIMULATED ANALYSIS. This demonstration does not verify document authenticity, vendor existence, or real-world completion.',
    },
  },
  {
    id: 'discrepancy',
    label: 'Scenario B — Potential Discrepancy',
    subtitle: 'Solar inverter invoice ($1,850) exceeding $1,200 allocation',
    category: 'Solar & Inverter Hardware',
    milestoneContext: 'Solar Classrooms · Milestone 4: Battery Bank & Inverter Commissioning',
    budgetAllocation: 1200,
    previouslySpent: 200,
    previewImageSvg: makeReceiptSvg(
      'RIFT SOLAR & POWER SYSTEMS',
      'RS-9941',
      '2026-11-24',
      '1. 5kVA Hybrid Solar Inverter ......... $1,550.00',
      '2. Surge Protection & Express Freight . $300.00',
      '$1,850.00',
      'Not itemized',
      '$1,850.00 USD'
    ),
    result: {
      mode: 'demo_simulated',
      document: {
        vendor: 'Rift Solar & Power Systems',
        documentNumber: 'RS-9941',
        date: '2026-11-24',
        currency: 'USD',
        totalAmount: 1850,
        tax: null,
        category: 'Solar & Inverter Hardware',
        description: '5kVA hybrid solar inverter, surge protection, and express freight',
        documentType: 'Supplier Invoice',
        readability: 'clear',
        readabilityIssues: ['Tax line is not itemized on the document.'],
      },
      assessment: {
        status: 'needs_review',
        summary:
          'Potential budget discrepancy detected. The document indicates an expense of $1,850, while the current category allocation is $1,200 (and $200 was previously reported spent, leaving $1,000 remaining). This exceeds the total allocation by $650 and the remaining allocation by $850. Further review is recommended.',
        budgetDifference: 650,
        budgetExceeded: true,
        categoryConsistency: 'Hardware matches solar category, though express freight ($300) may belong under Logistics.',
        projectRelevance: 'Relevant to classroom solar commissioning, but capacity/cost exceeds planned scope.',
        potentialDuplicate: 'No duplicate invoice number detected, though split freight billing should be checked.',
        concerns: [
          'Invoice total ($1,850) exceeds the $1,200 category allocation by $650.',
          'Combined with $200 previously reported spending, total category spending reaches $2,050.',
          'Tax amount is not itemized.',
        ],
        missingInformation: [
          'Approved budget revision memo explaining the $650 overage.',
          'Itemized breakdown separating freight charges from hardware cost.',
        ],
        recommendedQuestions: [
          'Was a 5kVA inverter approved instead of the originally budgeted 3.6kW unit?',
          'Why was $300 express freight billed under hardware rather than logistics?',
        ],
        recommendations: [
          'Pause milestone sign-off until the organizer documents the budget revision or provides a corrected invoice.',
        ],
      },
      disclaimer:
        'DEMO DATA — SIMULATED ANALYSIS. This demonstration does not establish fraud, verify document authenticity, or prove wrongdoing.',
    },
  },
];

