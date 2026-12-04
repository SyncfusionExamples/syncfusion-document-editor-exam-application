// SFDT (Syncfusion Document Text) definitions. Page size is A4 in points.
const pageFormat = {
  pageWidth: 595.3,
  pageHeight: 841.9,
  leftMargin: 72,
  rightMargin: 72,
  topMargin: 72,
  bottomMargin: 72,
  headerDistance: 36,
  footerDistance: 36,
};

const text = (t, format = {}) => ({ text: t, characterFormat: format });

const para = (inlines, paragraphFormat = {}) => ({
  paragraphFormat,
  inlines: Array.isArray(inlines) ? inlines : [text(inlines)],
});

const border = { lineStyle: 'Single', lineWidth: 0.5, color: '#000000' };
const cell = (t, bold = false, shade = '#FFFFFF') => ({
  blocks: [para([text(t, { bold, fontSize: 11 })])],
  cellFormat: {
    borders: { top: border, left: border, bottom: border, right: border },
    shading: { backgroundColor: shade },
    preferredWidthType: 'Point',
    preferredWidth: 150,
  },
});

const table = {
  rows: [
    { cells: [cell('Feature', true, '#D9E2F3'), cell('Details', true, '#D9E2F3'), cell('Status', true, '#D9E2F3')], rowFormat: { allowBreakAcrossPages: true } },
    { cells: [cell('DOCX import/export'), cell('Open and save Word files'), cell('Available')], rowFormat: { allowBreakAcrossPages: true } },
    { cells: [cell('Headers & footers'), cell('Page numbers included'), cell('Available')], rowFormat: { allowBreakAcrossPages: true } },
    { cells: [cell('Tables'), cell('Insert, edit and format'), cell('Available')], rowFormat: { allowBreakAcrossPages: true } },
  ],
  grid: [150, 150, 150],
  tableFormat: { allowAutoFit: false, leftIndent: 0 },
};

const pageNumberField = [
  { fieldType: 0, hasFieldEnd: true },
  text(' PAGE '),
  { fieldType: 2 },
  text('1'),
  { fieldType: 1 },
];

const headerFooters = {
  header: {
    blocks: [
      para([text('Syncfusion JS Document Editor', { bold: true, fontSize: 12, fontColor: '#1F3864' })], {
        textAlignment: 'Left',
        afterSpacing: 0,
      }),
      para([text('Sample Report  |  Confidential - Internal Use', { fontSize: 9, fontColor: '#666666' })], {
        textAlignment: 'Left',
        afterSpacing: 4,
        borders: { bottom: { lineStyle: 'Single', lineWidth: 1, color: '#1F3864' } },
      }),
    ],
  },
  footer: {
    blocks: [
      para(
        [
          text('Syncfusion JS Document Editor  |  Page ', { fontSize: 9, fontColor: '#666666' }),
          ...pageNumberField.map((f) => ({ ...f, characterFormat: { fontSize: 9, fontColor: '#666666' } })),
          text(' of ', { fontSize: 9, fontColor: '#666666' }),
          ...pageNumberField.map((f) =>
            f.text === ' PAGE ' ? { ...f, text: ' NUMPAGES ', characterFormat: { fontSize: 9, fontColor: '#666666' } } : { ...f, characterFormat: { fontSize: 9, fontColor: '#666666' } },
          ),
        ],
        {
          textAlignment: 'Center',
          borders: { top: { lineStyle: 'Single', lineWidth: 0.5, color: '#999999' } },
        },
      ),
    ],
  },
};

const base = {
  characterFormat: { fontFamily: 'Calibri', fontSize: 11 },
  paragraphFormat: { afterSpacing: 8, lineSpacing: 1.15, lineSpacingType: 'Multiple' },
  styles: [{ name: 'Normal', type: 'Paragraph', next: 'Normal' }],
};

const sampleDocument = JSON.stringify({
  ...base,
  sections: [
    {
      sectionFormat: pageFormat,
      headerFooters,
      blocks: [
        para([text('Getting Started with the Document Editor', { bold: true, fontSize: 20, fontColor: '#1F3864' })], {
          textAlignment: 'Center',
          afterSpacing: 12,
        }),
        para(
          'This one-page article shows what the Syncfusion JavaScript Document Editor can do. You can type here, ' +
            'change fonts and colours, align paragraphs, and use lists, tables, headers, footers and page numbers.',
          { textAlignment: 'Justify' },
        ),
        para([text('Key capabilities', { bold: true, fontSize: 14, fontColor: '#2F5496' })]),
        para([text('Rich text: ', { bold: true }), text('bold, '), text('italic, ', { italic: true }), text('underline', { underline: 'Single' }), text(', '), text('strikethrough', { strikethrough: 'SingleStrike' }), text(' and '), text('highlighted text.', { highlightColor: 'Yellow' })]),
        para('Import DOCX files with File > Open and save with File > Export > Word Document.'),
        para('Use the Insert tab to add tables, pictures, hyperlinks and page breaks.'),
        para([text('Feature summary', { bold: true, fontSize: 14, fontColor: '#2F5496' })]),
        table,
        para(''),
        para(
          'Edit the header or footer by double-clicking it. The page number in the footer updates automatically as the document grows.',
          { textAlignment: 'Left' },
        ),
      ],
    },
  ],
});

const blankDocument = JSON.stringify({
  ...base,
  sections: [
    {
      sectionFormat: pageFormat,
      headerFooters: { header: { blocks: [para('')] }, footer: { blocks: [para('')] } },
      blocks: [para('')],
    },
  ],
});
