// SFDT (Syncfusion Document Text) definitions. Page size is A4 in points.
// The sample document reproduces "Exam_Question_Paper.docx" (Northbridge Institute of Technology, CS201).
const tw = (twips) => twips / 20; // Word twips -> points

const pageFormat = {
  pageWidth: 595.3,
  pageHeight: 841.9,
  leftMargin: tw(1247),
  rightMargin: tw(1247),
  topMargin: tw(1417),
  bottomMargin: tw(1247),
  headerDistance: tw(624),
  footerDistance: tw(624),
  differentFirstPage: true,
};

const NAVY = '#1F2A5A';
const LABEL_FILL = '#E7E9F2';
const NOTE_FILL = '#F5F5F5';
const CONTENT_WIDTH = tw(9412);

const text = (t, format = {}) => ({ text: t, characterFormat: format });

const para = (inlines, paragraphFormat = {}) => ({
  paragraphFormat,
  inlines: Array.isArray(inlines) ? inlines : inlines === '' ? [] : [text(inlines)],
});

const code = (t, format = {}) => text(t, { fontFamily: 'Consolas', fontSize: 10, ...format });

const border = { lineStyle: 'Single', lineWidth: 0.5, color: '#000000' };
const allBorders = { top: border, left: border, bottom: border, right: border };

// Paragraph used inside table cells (line spacing 1.1, no space after)
const cellPara = (inlines, extra = {}) => para(inlines, { afterSpacing: 0, lineSpacing: 1.1, lineSpacingType: 'Multiple', ...extra });
const centered = { textAlignment: 'Center' };

const cell = (blocks, widthTwips, { fill, span, vCenter } = {}) => ({
  blocks,
  cellFormat: {
    borders: allBorders,
    ...(fill ? { shading: { backgroundColor: fill } } : {}),
    ...(span ? { columnSpan: span } : {}),
    ...(vCenter ? { verticalAlignment: 'Center' } : {}),
    preferredWidthType: 'Point',
    preferredWidth: tw(widthTwips),
    cellWidth: tw(widthTwips),
  },
});

const row = (cells, rowFormat = {}) => ({ cells, rowFormat: { allowBreakAcrossPages: false, ...rowFormat } });

const makeTable = (rows, grid, { padded = true } = {}) => ({
  rows,
  grid: grid.map(tw),
  tableFormat: {
    allowAutoFit: false,
    leftIndent: 0,
    tableAlignment: 'Center',
    ...(padded ? { topMargin: 3, bottomMargin: 3, leftMargin: 5, rightMargin: 5 } : {}),
    borders: { ...allBorders, horizontal: border, vertical: border },
  },
});

const spacer = (afterTwips) => para('', { afterSpacing: tw(afterTwips) });

// ---- Header / footer -------------------------------------------------------
const rightTab = [{ position: CONTENT_WIDTH, tabJustification: 'Right', tabLeader: 'None', deletePosition: 0 }];

const field = (instruction, format) => [
  { fieldType: 0, hasFieldEnd: true, characterFormat: format },
  text(instruction, format),
  { fieldType: 2, characterFormat: format },
  text('1', format),
  { fieldType: 1, characterFormat: format },
];

const header = {
  blocks: [
    para(
      [
        text('Northbridge Institute of Technology', { bold: true, fontSize: 9, fontColor: NAVY }),
        text('\tCS201 \u2013 Data Structures & Algorithms', { fontSize: 9, fontColor: NAVY }),
      ],
      {
        afterSpacing: 0,
        lineSpacing: 1,
        lineSpacingType: 'Multiple',
        tabs: rightTab,
        borders: { bottom: { lineStyle: 'Single', lineWidth: 0.75, color: NAVY, space: 4 } },
      },
    ),
  ],
};

const pageFont = { fontSize: 9 };
const pageBold = { fontSize: 9, bold: true };
const footer = {
  blocks: [
    para(
      [
        text('End Semester Examination \u2013 December 2026 | Confidential until the examination', {
          italic: true,
          fontSize: 8,
          fontColor: '#595959',
        }),
        text('\tPage ', pageFont),
        ...field(' PAGE ', pageBold),
        text(' of ', pageFont),
        ...field(' NUMPAGES ', pageBold),
      ],
      {
        afterSpacing: 0,
        lineSpacing: 1,
        lineSpacingType: 'Multiple',
        tabs: rightTab,
        borders: { top: { lineStyle: 'Single', lineWidth: 0.5, color: '#808080', space: 4 } },
      },
    ),
  ],
};

const emptyHeaderFooter = { blocks: [para('')] };

const headersFooters = {
  header,
  footer,
  firstPageHeader: emptyHeaderFooter,
  firstPageFooter: footer, // the source document uses the same footer on the first page
};

// ---- Styles & list ---------------------------------------------------------
const styles = [
  {
    name: 'Normal',
    type: 'Paragraph',
    next: 'Normal',
    characterFormat: { fontFamily: 'Calibri', fontSize: 11 },
    paragraphFormat: { afterSpacing: 6, lineSpacing: 1.15, lineSpacingType: 'Multiple' },
  },
  {
    name: 'Title',
    type: 'Paragraph',
    basedOn: 'Normal',
    next: 'Normal',
    characterFormat: { fontFamily: 'Calibri', fontSize: 20, bold: true, fontColor: NAVY },
    paragraphFormat: {
      textAlignment: 'Center',
      beforeSpacing: 0,
      afterSpacing: 2,
      lineSpacing: 1,
      lineSpacingType: 'Multiple',
      keepWithNext: true,
    },
  },
  {
    name: 'Heading 1',
    type: 'Paragraph',
    basedOn: 'Normal',
    next: 'Normal',
    characterFormat: { fontFamily: 'Calibri', fontSize: 14, bold: true, fontColor: NAVY },
    paragraphFormat: {
      beforeSpacing: 14,
      afterSpacing: 4,
      keepWithNext: true,
      keepLinesTogether: true,
      outlineLevel: 'Level1',
      borders: { bottom: { lineStyle: 'Single', lineWidth: 1, color: NAVY, space: 1 } },
    },
  },
  {
    name: 'Heading 2',
    type: 'Paragraph',
    basedOn: 'Normal',
    next: 'Normal',
    characterFormat: { fontFamily: 'Calibri', fontSize: 12, bold: true, fontColor: NAVY },
    paragraphFormat: { beforeSpacing: 10, afterSpacing: 3, keepWithNext: true, keepLinesTogether: true, outlineLevel: 'Level2' },
  },
];

const abstractLists = [
  {
    abstractListId: 0,
    levels: [
      {
        startAt: 1,
        restartLevel: 0,
        listLevelPattern: 'Arabic',
        numberFormat: '%1.',
        followCharacter: 'Tab',
        paragraphFormat: { leftIndent: 25.5, firstLineIndent: -18 },
        characterFormat: {},
      },
    ],
  },
];
const lists = [{ abstractListId: 0, listId: 0 }];

// ---- Body content ----------------------------------------------------------
const labelCell = (t, width, extra = {}) => cell([cellPara([text(t, { bold: true })])], width, { fill: LABEL_FILL, vCenter: true, ...extra });
const valueCell = (t, width) => cell([cellPara(t === '' ? '' : [text(t)])], width, { vCenter: true });

const infoTable = (rows, rowFormat) =>
  makeTable(
    rows.map((r) => row([labelCell(r[0], 1928), valueCell(r[1], 2835), labelCell(r[2], 1928), valueCell(r[3], 2721)], rowFormat)),
    [1927, 2835, 1927, 2721],
  );

const examDetails = infoTable([
  ['Subject', 'Data Structures & Algorithms', 'Course Code', 'CS201'],
  ['Duration', '2 Hours (120 minutes)', 'Maximum Marks', '60'],
  ['Date', '14 December 2026', 'Reading Time', '10 minutes'],
]);

const candidateInfo = infoTable(
  [
    ['Candidate Name', '', 'Roll Number', ''],
    ['Programme / Section', '', 'Seat Number', ''],
    ['Invigilator Signature', '', 'Candidate Signature', ''],
  ],
  { height: tw(510), heightType: 'AtLeast' },
);

const listItem = (parts) =>
  para(parts, { afterSpacing: 2, contextualSpacing: true, listFormat: { listId: 0, listLevelNumber: 0 } });
const plain = (t) => text(t);
const b = (t) => text(t, { bold: true });
const i = (t) => text(t, { italic: true });

const instructions = [
  listItem([plain('Write your name and roll number in the spaces above '), b('before you begin'), plain('.')]),
  listItem([plain('This paper has three sections: '), b('A'), plain(', '), b('B'), plain(' and '), b('C'), plain('.')]),
  listItem([plain('Section A is '), b('compulsory'), plain('. In Sections B and C, attempt only the number of questions stated.')]),
  listItem([plain('The marks for each question are shown in the '), i('right-hand column'), plain('.')]),
  listItem([plain('Answer all parts of a question together, and start each question on a fresh page of the answer book.')]),
  listItem([plain('Use of calculators, mobile phones and electronic devices is '), text('strictly prohibited', { bold: true, underline: 'Single' }), plain('.')]),
];

const structureHeader = (labels, widths, aligns) =>
  row(
    labels.map((l, n) =>
      cell([cellPara([text(l, { bold: true, fontColor: '#FFFFFF' })], aligns[n] ? centered : {})], widths[n], { fill: NAVY }),
    ),
    { isHeader: true },
  );

const structureWidths = [1814, 3742, 1928, 1928];
const structureAligns = [true, false, true, true];
const structureRow = (vals, { fill, bold } = {}) =>
  row(
    vals.map((v, n) =>
      cell(
        [cellPara(v === '' ? '' : [text(v, bold ? { bold: true } : {})], structureAligns[n] ? centered : { textAlignment: 'Left' })],
        structureWidths[n],
        { fill },
      ),
    ),
  );

const paperStructure = makeTable(
  [
    structureHeader(['Section', 'Type of Question', 'Attempt', 'Marks'], structureWidths, structureAligns),
    structureRow(['A', 'Multiple choice (1 mark each)', 'All 10', '10']),
    structureRow(['B', 'Short answer (4 marks each)', 'Any 5 of 6', '20']),
    structureRow(['C', 'Long answer (10 marks each)', 'Any 3 of 4', '30']),
    structureRow(['', 'Total', '', '60'], { fill: LABEL_FILL, bold: true }),
  ],
  structureWidths.map((w, n) => (n === 1 ? 3742 : n === 0 ? 1814 : 1927)),
);

const pageBreak = para([text('\f')]);
const sectionIntro = (t) => para([text(t, { italic: true })], { afterSpacing: 8 });

const Q_WIDTHS = [737, 7540, 1134];
const Q_GRID = [737, 7541, 1134];

const questionHeader = () =>
  row(
    [
      cell([cellPara([text('Q. No.', { bold: true, fontColor: '#FFFFFF' })], centered)], Q_WIDTHS[0], { fill: NAVY }),
      cell([cellPara([text('Question', { bold: true, fontColor: '#FFFFFF' })], centered)], Q_WIDTHS[1], { fill: NAVY }),
      cell([cellPara([text('Marks', { bold: true, fontColor: '#FFFFFF' })], centered)], Q_WIDTHS[2], { fill: NAVY }),
    ],
    { isHeader: true },
  );

const mcq = (no, question, options) =>
  row([
    cell([cellPara([text(String(no), { bold: true })], centered)], Q_WIDTHS[0], { vCenter: true }),
    cell(
      [
        cellPara([text(question)], { afterSpacing: 3 }),
        cellPara([text(options.map((o, n) => `(${'abcd'[n]}) ${o}`).join('      '))], { leftIndent: 17 }),
      ],
      Q_WIDTHS[1],
    ),
    cell([cellPara([text('1')], centered)], Q_WIDTHS[2], { vCenter: true }),
  ]);

const sectionA = makeTable(
  [
    questionHeader(),
    mcq(1, 'What is the worst-case time complexity of searching for an element in an unbalanced binary search tree with n nodes?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)']),
    mcq(2, 'Which data structure is used to implement a Last-In-First-Out (LIFO) policy?', ['Queue', 'Stack', 'Linked list', 'Heap']),
    mcq(3, 'Which sorting algorithm has an average-case time complexity of O(n log n) and is NOT in-place?', ['Merge sort', 'Bubble sort', 'Insertion sort', 'Selection sort']),
    mcq(4, 'In a min-heap stored in an array (index starting at 1), the parent of the node at index i is at index:', ['2i', '2i + 1', '\u230Ai / 2\u230B', 'i \u2212 1']),
    mcq(5, 'Which traversal of a binary search tree produces the keys in ascending order?', ['Pre-order', 'In-order', 'Post-order', 'Level-order']),
    mcq(6, 'Which algorithm finds the shortest paths from a single source in a graph with non-negative edge weights?', ['Kruskal\u2019s', 'Prim\u2019s', 'Dijkstra\u2019s', 'Floyd\u2013Warshall']),
    mcq(7, 'The number of edges in a complete undirected graph with n vertices is:', ['n', 'n(n \u2212 1)/2', 'n\u00B2', 'n \u2212 1']),
    mcq(8, 'Which collision-resolution technique stores colliding keys in a linked list at the same table index?', ['Linear probing', 'Quadratic probing', 'Chaining', 'Double hashing']),
    mcq(9, 'The recurrence T(n) = 2T(n/2) + n solves to:', ['O(n)', 'O(n log n)', 'O(n\u00B2)', 'O(log n)']),
    mcq(10, 'Which of the following is a self-balancing binary search tree?', ['Trie', 'AVL tree', 'B\u207A tree leaf list', 'Binary heap']),
  ],
  Q_GRID,
);

const shortQ = (no, question) =>
  row([
    cell([cellPara([text(String(no), { bold: true })], centered)], Q_WIDTHS[0], { vCenter: true }),
    cell([cellPara([text(question)])], Q_WIDTHS[1]),
    cell([cellPara([text('4')], centered)], Q_WIDTHS[2], { vCenter: true }),
  ]);

const sectionB = makeTable(
  [
    questionHeader(),
    shortQ(11, 'Differentiate between an array and a singly linked list. Give one advantage of each.'),
    shortQ(12, 'Explain the difference between a stack and a queue. Name one real-world application of each.'),
    shortQ(13, 'Define the terms \u201Cdepth\u201D and \u201Cheight\u201D of a node in a tree. Calculate the height of a complete binary tree with 15 nodes.'),
    shortQ(14, 'Perform a push of the values 8, 3, 5 and then two pop operations on an empty stack. Show the stack after each operation.'),
    shortQ(15, 'State two differences between Breadth-First Search (BFS) and Depth-First Search (DFS). Which data structure does each use?'),
    shortQ(16, 'What is a hash function? List two properties of a good hash function.'),
  ],
  Q_GRID,
);

// Long-answer question: shaded title row, optional shaded stem, then lettered parts
const longQuestion = (no, title, stemBlocks, parts) =>
  makeTable(
    [
      row([
        cell([cellPara([text(String(no), { bold: true })], centered)], Q_WIDTHS[0], { fill: LABEL_FILL }),
        cell([cellPara([text(title)])], Q_WIDTHS[1], { fill: LABEL_FILL }),
        cell([cellPara([text('10', { bold: true })], centered)], Q_WIDTHS[2], { fill: LABEL_FILL }),
      ]),
      ...(stemBlocks ? [row([cell(stemBlocks, 9411, { fill: NOTE_FILL, span: 3 })], { allowBreakAcrossPages: true })] : []),
      ...parts.map(([letter, q, marks]) =>
        row([
          cell([cellPara([text(letter)], centered)], Q_WIDTHS[0]),
          cell([cellPara([text(q)])], Q_WIDTHS[1]),
          cell([cellPara([text(String(marks))], centered)], Q_WIDTHS[2]),
        ]),
      ),
    ],
    Q_GRID,
  );

const stemText = (t) => cellPara([text(t, { italic: true })], { afterSpacing: 3 });

const q17 = longQuestion(
  17,
  'Binary Search Trees',
  [
    stemText('Insert the following keys, in the given order, into an initially empty binary search tree:'),
    cellPara([code('50,  30,  70,  20,  40,  60,  80,  35', { fontSize: 11, bold: true })], centered),
  ],
  [
    ['(a)', 'Draw the resulting binary search tree.', 3],
    ['(b)', 'Write the in-order, pre-order and post-order traversals of the tree.', 3],
    ['(c)', 'Show the tree after deleting the key 30. State which deletion case applies.', 4],
  ],
);

const codeLine = (t) => cellPara([code(t)], { leftIndent: 28.35, lineSpacing: 1, lineSpacingType: 'Multiple' });

const q18 = longQuestion(
  18,
  'Sorting Algorithms',
  [
    stemText('Consider the following array and the pseudocode of insertion sort:'),
    codeLine('INSERTION-SORT(A, n)'),
    codeLine('  for j \u2190 2 to n'),
    codeLine('      key \u2190 A[j];  i \u2190 j \u2212 1'),
    codeLine('      while i > 0 and A[i] > key'),
    codeLine('          A[i + 1] \u2190 A[i];  i \u2190 i \u2212 1'),
    codeLine('      A[i + 1] \u2190 key'),
    cellPara([code('A = [ 29,  10,  14,  37,  13 ]', { fontSize: 11, bold: true })], { ...centered, beforeSpacing: 4 }),
  ],
  [
    ['(a)', 'Trace the algorithm on the array A, showing the array after each pass of the outer loop.', 4],
    ['(b)', 'Derive the best-case and worst-case time complexity of insertion sort, and state the input that produces each.', 3],
    ['(c)', 'Compare insertion sort with merge sort on the basis of time complexity, space complexity and stability.', 3],
  ],
);

// Nested edge/weight table inside the Q19 stem
const edgeCols = 7;
const edgeW = 1344;
const edgeRow = (label, values) =>
  row(
    [
      cell([cellPara([text(label, { bold: true })], centered)], edgeW, { fill: LABEL_FILL }),
      ...values.map((v) => cell([cellPara([text(v)], centered)], edgeW)),
    ],
    { allowBreakAcrossPages: true },
  );
const edgeTable = makeTable(
  [edgeRow('Edge', ['A\u2013B', 'A\u2013C', 'B\u2013C', 'B\u2013D', 'C\u2013E', 'D\u2013F']), edgeRow('Weight', ['4', '2', '1', '5', '8', '3'])],
  new Array(edgeCols).fill(edgeW),
  { padded: false },
);

const q19 = longQuestion(
  19,
  'Graph Algorithms',
  [
    cellPara([text('A weighted undirected graph has vertices A\u2013F and the edges listed below:', { italic: true })], { afterSpacing: 4 }),
    edgeTable,
    cellPara(''),
  ],
  [
    ['(a)', 'Represent the graph as an adjacency matrix and an adjacency list.', 3],
    ['(b)', 'Apply Dijkstra\u2019s algorithm from source A and list the final shortest distance to every vertex.', 4],
    ['(c)', 'Find a minimum spanning tree using Kruskal\u2019s algorithm and give its total weight.', 3],
  ],
);

const q20 = longQuestion(20, 'Hashing and Complexity Analysis', null, [
  ['(a)', 'Insert the keys 12, 25, 35, 26, 15, 45 into a hash table of size 10 using h(k) = k mod 10 with linear probing. Show the final table.', 4],
  ['(b)', 'Repeat part (a) using separate chaining and compare the number of comparisons needed to search for key 45.', 3],
  ['(c)', 'Using the Master Theorem, solve T(n) = 4T(n/2) + n and state which case applies.', 3],
]);

const bodyBlocks = [
  para([text('NORTHBRIDGE INSTITUTE OF TECHNOLOGY', { bold: true, fontSize: 18, fontColor: NAVY })], { textAlignment: 'Center', afterSpacing: 0 }),
  para([text('Department of Computer Science and Engineering', { italic: true })], { textAlignment: 'Center', afterSpacing: 6 }),
  para([text('End Semester Examination')], { styleName: 'Title' }),
  para([text('B.Tech (CSE) \u2013 Semester III \u2013 December 2026')], { textAlignment: 'Center', afterSpacing: 10 }),
  examDetails,
  spacer(40),
  para([text('Candidate Information')], { styleName: 'Heading 2' }),
  candidateInfo,
  para([text('Instructions to Candidates')], { styleName: 'Heading 2' }),
  ...instructions,
  para([b('Note: '), i('Any form of malpractice will be dealt with under the Institute\u2019s Examination Regulations.')], {
    beforeSpacing: 4,
    leftIndent: 25.5,
  }),
  para([text('Paper Structure')], { styleName: 'Heading 2' }),
  paperStructure,

  pageBreak,
  para([text('Section A \u2013 Multiple Choice Questions')], { styleName: 'Heading 1' }),
  sectionIntro('Attempt ALL questions. Each question carries 1 mark. Circle the letter of the correct option.   [10 \u00D7 1 = 10 marks]'),
  sectionA,

  pageBreak,
  para([text('Section B \u2013 Short Answer Questions')], { styleName: 'Heading 1' }),
  sectionIntro('Attempt any FIVE of the six questions. Each question carries 4 marks.   [5 \u00D7 4 = 20 marks]'),
  sectionB,

  pageBreak,
  para([text('Section C \u2013 Long Answer Questions')], { styleName: 'Heading 1' }),
  sectionIntro('Attempt any THREE of the four questions. Each question carries 10 marks.   [3 \u00D7 10 = 30 marks]'),
  q17,
  spacer(80),
  q18,
  spacer(80),
  q19,
  spacer(80),
  q20,
  spacer(80),
  para([text('\u2014  END OF QUESTION PAPER  \u2014', { bold: true, fontSize: 10, fontColor: NAVY })], { beforeSpacing: 10, textAlignment: 'Center' }),
];

const base = {
  characterFormat: { fontFamily: 'Calibri', fontSize: 11 },
  paragraphFormat: { afterSpacing: 6, lineSpacing: 1.15, lineSpacingType: 'Multiple' },
  styles,
  abstractLists,
  lists,
};

const sampleDocument = JSON.stringify({
  ...base,
  sections: [{ sectionFormat: pageFormat, headersFooters, blocks: bodyBlocks }],
});

const blankDocument = JSON.stringify({
  ...base,
  sections: [
    {
      sectionFormat: { ...pageFormat, differentFirstPage: false },
      headersFooters: { header: { blocks: [para('')] }, footer: { blocks: [para('')] } },
      blocks: [para('')],
    },
  ],
});
