const { DocumentEditorContainer, Toolbar, Ribbon } = ej.documenteditor;


DocumentEditorContainer.Inject(Toolbar, Ribbon);

// The trailing slash is required: endpoints are built as `${SERVICE_URL}Export`.
const SERVICE_URL = 'https://localhost:7194/api/DocumentEditor/';
const EXAM_DOCUMENT_NAME = 'Exam_Question_Paper.docx';
const PDF_MENU_ID = 'export-pdf';
const NEW_MENU_ID = 'new-a4';

const container = new DocumentEditorContainer({
  toolbarMode: 'Ribbon',
  ribbonLayout: 'Classic',
  height: '100%',
  enableToolbar: true,
  showPropertiesPane: true,
  documentEditorSettings: { showRuler: true },
  fileMenuItems: [
    { id: NEW_MENU_ID, text: 'New', iconCss: 'e-icons e-de-ctnr-new' },
    'Open',
    'Export',
    { id: PDF_MENU_ID, text: 'Export as PDF', iconCss: 'e-icons e-print' },
    'Print',
  ],
  fileMenuItemClick: (args) => {
    if (args.item.id === NEW_MENU_ID) container.documentEditor.openBlank();
    if (args.item.id === PDF_MENU_ID) exportAsPdf();
  },
 created: () => loadExamPaper(),
});
// DOCX/RTF/HTML files are converted to SFDT by this web service when opened.
container.serviceUrl = SERVICE_URL;
container.appendTo('#editor');


/// Loads Exam_Question_Paper.docx (relative URL, so it works under any base path),
// converts it to SFDT through the web service's Import endpoint and opens it.
async function loadExamPaper() {
  const editor = container.documentEditor;
  try {
    const response = await fetch('./src/Exam_Question_Paper.docx');
    if (!response.ok) throw new Error('Failed to fetch the document (' + response.status + ')');
    const formData = new FormData();
    formData.append('files', await response.blob(), 'Exam_Question_Paper.docx');
    const imported = await fetch(SERVICE_URL + 'Import', { method: 'POST', body: formData });
    if (!imported.ok) throw new Error('Import failed (' + imported.status + ')');
    editor.open(await imported.text());
    editor.documentName = 'Exam_Question_Paper';
  } catch (error) {
    console.error(error);
    editor.openBlank();
  }
}


// Exports the document as a PDF in the browser. Each page is rendered as an image with
// the Document Editor, then added to a PDF built with the Syncfusion PdfDocument. No web service is needed.
function exportAsPdf() {
  const { PdfDocument, PdfBitmap, SizeF } = ej.pdfexport;
  const editor = container.documentEditor;
  const fileName = editor.documentName || 'Document';
  const pdf = new PdfDocument();
  pdf.pageSettings.margins.all = 0;
  for (let page = 1; page <= editor.pageCount; page++) {
    const image = editor.exportAsImage(page, 'Jpeg');
    const width = parseFloat(image.style.width) * 0.75; // CSS pixels to points
    const height = parseFloat(image.style.height) * 0.75;
    pdf.pageSettings.size = new SizeF(width, height);
    pdf.pages.add().graphics.drawImage(new PdfBitmap(image.src.split(',')[1]), 0, 0, width, height);
  }
  pdf.save(`${fileName}.pdf`);
  pdf.destroy();
}
