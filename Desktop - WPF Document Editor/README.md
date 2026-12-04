# WPF DOCX Editor

A desktop word processor for Windows. It opens, edits and saves Word documents and exports them to PDF. It runs fully offline.

## Key features

- Import and export DOCX. DOC, DOTX, RTF, HTML and TXT also open, and DOCX, DOC, RTF, HTML and TXT also save.
- Text and paragraph formatting from the ribbon: fonts, styles, alignment, lists, spacing, indents and colours.
- Tables, headers, footers, page numbers, page breaks.
- New documents start as A4 (210 x 297 mm) with 1-inch margins.
- PDF export through Syncfusion DocIO and the DocToPDF converter, with no network calls.
- A toolbar and a ribbon File menu that run the same commands, plus keyboard shortcuts.

## Technology stack

| Part | Choice |
|---|---|
| Runtime | .NET 8 (`net8.0-windows`) |
| UI | WPF |
| Editor and ribbon | Syncfusion `SfRichTextBoxAdv` and `SfRichTextRibbon` 35.2.15 |
| DOCX handling | Syncfusion DocIO, a dependency of the editor package |
| PDF export | `Syncfusion.DocToPDFConverter.Wpf` and `Syncfusion.Pdf.Wpf` |
| Theme | Syncfusion Windows 11 Light |

## Setup and run

You need Windows, the .NET 8 SDK and a Syncfusion licence key.

```
set SYNCFUSION_LICENSE_KEY=<your key>
dotnet build
dotnet run --project WPFDOCXEditorApp
```

The key is read from the environment variable and checked locally. It is never stored in source. Without a key, Syncfusion shows its trial banner.

## Usage guide

| Action | Toolbar button | File menu item | Shortcut |
|---|---|---|---|
| New document | New | New | Ctrl+N |
| Open a document | Import DOCX | Open | Ctrl+O |
| Save | Save | Save | Ctrl+S |
| Save under a new name | Save As | Save as | Ctrl+Shift+S |
| Save a copy as DOCX | Export DOCX | Export DOCX | none |
| Export to PDF | Export PDF | Export PDF | Ctrl+Shift+E |
| Print | none | Print | none |
| Close the app | none | Exit | Alt+F4 |

- **Import and export DOCX.** Import DOCX opens a file and makes it the current document. Export DOCX writes a copy and leaves the current file name and unsaved state alone. Save writes to the current file.
- **Edit.** Use the ribbon tabs for formatting, tables, headers and footers, page numbers, and page setup. Ctrl+Enter inserts a page break.
- **Export PDF.** Choose Export PDF and pick a file name. The editor content is converted to DOCX in memory and then to PDF.

## Known limitations

- **PDF layout.** The PDF comes from DocIO's layout engine, not the on-screen layout. Pagination can differ slightly on complex documents. Check the PDF of any layout-critical document.
- **Fonts.** The converter uses fonts installed on the machine. A missing font is replaced, which can change line breaks.
- **Word features.** Some content, such as SmartArt, some charts and complex fields, may not be editable or may not round-trip exactly.
- **Page setup.** Only new documents get A4 automatically. Opened files keep their own page setup. Change it on the ribbon Layout tab.
- **Page units.** A4 is set as 793.7 x 1122.5 units at 96 DPI. Check that a new document shows A4 pages.