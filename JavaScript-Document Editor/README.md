# Syncfusion JavaScript Document Editor Sample

## Description and Purpose

This sample shows how to host the Syncfusion JavaScript Document Editor (`DocumentEditorContainer`) in a plain JavaScript page. It gives you a Word-style editor in the browser, with a ribbon, a properties pane and a ruler.

Use it as a starting point when you need to:

- Create and edit rich documents in a web page.
- Open Word files and save them back as Word files.
- Export a document as PDF.
- Build a document from code in the SFDT format.

The editor opens with a one-page sample article. The sample loads the Syncfusion scripts and the Material 3 theme from the local `scripts` and `styles` folders, so it needs no component packages. Open and PDF export use an ASP.NET Core web service that you run locally.

## Features

### Ribbon toolbar and properties pane

The container shows a classic ribbon, a properties pane for text, paragraph, table and image settings, and a ruler. The `Toolbar` and `Ribbon` modules must be injected before you create the container.

```js
const { DocumentEditorContainer, Toolbar, Ribbon } = ej.documenteditor;

DocumentEditorContainer.Inject(Toolbar, Ribbon);

const container = new DocumentEditorContainer({
  toolbarMode: 'Ribbon',
  ribbonLayout: 'Classic',
  height: '100%',
  enableToolbar: true,
  showPropertiesPane: true,
  documentEditorSettings: { showRuler: true },
});
container.appendTo('#editor');
```

### Sample document loaded on start

When the container is created, the `created` event opens a sample document. The document is a JSON string in SFDT (Syncfusion Document Text) format.

```js
const container = new DocumentEditorContainer({
  created: () => container.documentEditor.open(sampleDocument),
});
```

### Document built from code (SFDT)

`src/sample-document.js` builds the sample with small helper functions. The helpers create text runs, paragraphs, table cells, headers and footers, and the result is serialized with `JSON.stringify`. Page size is A4, in points.

```js
const text = (t, format = {}) => ({ text: t, characterFormat: format });

const para = (inlines, paragraphFormat = {}) => ({
  paragraphFormat,
  inlines: Array.isArray(inlines) ? inlines : [text(inlines)],
});

para([text('Getting Started with the Document Editor', { bold: true, fontSize: 20, fontColor: '#1F3864' })], {
  textAlignment: 'Center',
});
```

### Rich text formatting

Each text run takes a `characterFormat` object. The sample uses bold, italic, underline, strikethrough, font color and highlight color.

```js
para([
  text('Rich text: ', { bold: true }),
  text('italic, ', { italic: true }),
  text('underline', { underline: 'Single' }),
  text('strikethrough', { strikethrough: 'SingleStrike' }),
  text('highlighted text.', { highlightColor: 'Yellow' }),
]);
```

### Tables

A table is a list of rows. Each row holds cells, and each cell holds blocks plus a `cellFormat` for borders, shading and width.

```js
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
```

### Headers, footers and page number fields

Headers and footers are defined in `headerFooters`. The footer uses the `PAGE` and `NUMPAGES` fields, so the page count updates as the document grows.

```js
const pageNumberField = [
  { fieldType: 0, hasFieldEnd: true },
  text(' PAGE '),
  { fieldType: 2 },
  text('1'),
  { fieldType: 1 },
];
```

### New blank A4 document

The File menu has a custom **New** item. It opens a blank SFDT document with the same A4 page settings.

```js
const NEW_MENU_ID = 'new-a4';

fileMenuItems: [
  { id: NEW_MENU_ID, text: 'New', iconCss: 'e-icons e-de-ctnr-new' },
  'Open',
  'Export',
  { id: PDF_MENU_ID, text: 'Export as PDF', iconCss: 'e-icons e-print' },
  'Print',
],
fileMenuItemClick: (args) => {
  if (args.item.id === NEW_MENU_ID) container.documentEditor.open(blankDocument);
  if (args.item.id === PDF_MENU_ID) exportAsPdf();
},
```

### Open Word files through the web service

Set `serviceUrl` to the Syncfusion Document Editor web service. When you choose **Open**, the service converts DOCX, RTF and HTML files to SFDT so the editor can display them.

```js
const SERVICE_URL = 'http://localhost:62869/api/documenteditor/';

container.serviceUrl = SERVICE_URL;
```

The service URL points to the ASP.NET Core web service that you run on your own machine. See [Run the server side (ASP.NET Core web service)](#run-the-server-side-aspnet-core-web-service).

### Export as PDF

**Export as PDF** serializes the document with `editor.serialize()` and posts it to the service's `Export` endpoint. The code checks that the response starts with `%PDF-` before it downloads the file. If the service fails or times out after 30 seconds, the code calls `editor.print()`, so you can choose "Save as PDF" in the browser print dialog.

```js
async function exportAsPdf() {
  const editor = container.documentEditor;
  const fileName = editor.documentName || 'Document';
  try {
    const response = await fetch(`${SERVICE_URL}Export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Content: editor.serialize(), FileName: `${fileName}.pdf` }),
    });
    const blob = await response.blob();
    if (!response.ok || !(await isPdf(blob))) throw new Error(`PDF service returned ${response.status}`);
    // Download the blob.
  } catch (error) {
    editor.print();
  }
}
```

## Folder Structure

```
DocumentEditor-JS/
├── index.html             Page shell, #editor element
├── package.json           Project scripts (dev, start)
├── scripts/               Syncfusion Document Editor script (ej2-document.min.js)
├── styles/                Syncfusion Material theme (material.min.css)
└── src/
    ├── main.js            Creates the DocumentEditorContainer, File menu and PDF export
    ├── sample-document.js SFDT builders for the sample and blank documents
    └── style.css          Page layout and title bar styles
```

## How to Run the Sample

### Prerequisites

- Node.js and npm.
- .NET SDK, to run the ASP.NET Core web service. Open and PDF export need it.

### Steps

1. Start the web service first. Follow [Run the server side (ASP.NET Core web service)](#run-the-server-side-aspnet-core-web-service).

2. Open a terminal in the `ClientSide` folder.

   ```bash
   cd ClientSide
   ```

3. Start the development server. This sample has no packages to install.

   ```bash
   npm run dev
   ```

4. Open the local address the command prints in your browser. The editor shows the sample document.

## Run the server side (ASP.NET Core web service)

Open, Export and other server-backed features call an ASP.NET Core web service. For details about the service, see [Web services overview](https://help.syncfusion.com/document-processing/word/word-processor/javascript-es5/web-services-overview).

1. Open the ASP.NET Core web service project (the server side folder) in a terminal.

2. Restore packages and run the project.

   ```bash
   dotnet restore
   dotnet run
   ```

3. Note the URL the service listens on. For example, `http://localhost:62869/`.

4. Set `serviceUrl` in `src/main.js` to that URL with `api/documenteditor/` added at the end. If your running web service URL is `http://localhost:62869/`, set the `serviceUrl` as shown below:

   ```js
   container.serviceUrl = "http://localhost:62869/api/documenteditor/";
   ```
