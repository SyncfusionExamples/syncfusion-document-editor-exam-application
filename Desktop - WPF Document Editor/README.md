# WPF DOCX Editor (exam sample)

A WPF sample that shows an exam question paper in the Syncfusion Rich Text Editor. You can edit the document, change its page size, and export it to PDF. The app works offline and makes no network calls.

## What the sample does

- **Opens a bundled paper.** On start, the app loads `Assets/Exam_Question_Paper.docx` into the editor.
- **Edits with the ribbon.** The Syncfusion ribbon gives you fonts, styles, alignment, lists, spacing, tables and other formatting.
- **Changes the page size.** The Size box in the top bar lists nine sizes: Letter, Tabloid, Legal, Statement, Executive, A3, A4, B4 (JIS) and B5 (JIS). Choosing a size sets the page size of every section in the open document.
- **Exports to PDF.** Export PDF saves the open document as a PDF. The editor content is converted to DOCX in memory, then to PDF. No file is written until you pick a save location.
- **Shows unsaved changes.** The window title adds `*` after you edit the document.

## Technology stack

| Part | Choice |
|---|---|
| Runtime | .NET 8 (`net8.0-windows`) |
| UI | WPF, with a Syncfusion `RibbonWindow` |
| Editor and ribbon | Syncfusion `SfRichTextBoxAdv` and `SfRichTextRibbon` 35.2.15 |
| DOCX handling | Syncfusion DocIO, a dependency of the editor package |
| PDF export | `Syncfusion.DocToPDFConverter.Wpf` and `Syncfusion.Pdf.Wpf` |
| Theme | Syncfusion Windows 11 Light |

## Project layout

| Path | Purpose |
|---|---|
| `WPFDOCXEditorApp/MainWindow.xaml` | Window, top bar with Export PDF and the Size box, ribbon and editor |
| `WPFDOCXEditorApp/MainWindow.xaml.cs` | Startup document load, page size handling, title updates |
| `WPFDOCXEditorApp/PdfExporter.cs` | Editor to PDF conversion |
| `WPFDOCXEditorApp/App.xaml.cs` | Syncfusion licence registration from an environment variable |
| `WPFDOCXEditorApp/Assets/Exam_Question_Paper.docx` | The paper the app opens at start |

## Setup and run

You need Windows, the .NET 8 SDK and a Syncfusion licence key.

```
set SYNCFUSION_LICENSE_KEY=<your key>
dotnet build
cd WPFDOCXEditorApp
dotnet run
```

Run `dotnet run` from the `WPFDOCXEditorApp` folder. The app loads the paper with the relative path `Assets/Exam_Question_Paper.docx`. If you run it from another folder, the start-up load fails.

The licence key is read from the `SYNCFUSION_LICENSE_KEY` environment variable and checked locally. It is never stored in source. Without a key, Syncfusion shows its trial banner.

## Usage guide

| Action | Where | Shortcut |
|---|---|---|
| Export the document to PDF | Export PDF button in the top bar | Ctrl+Shift+E |
| Change the page size | Size box in the top bar | none |
| Format text, tables and layout | Ribbon tabs | Editor shortcuts |

- **Export PDF.** Click Export PDF or press Ctrl+Shift+E. Pick a file name in the save dialog. The status bar shows the path after a successful export. If the file cannot be written, an error message appears.
- **Page size.** Pick a size in the Size box. The change applies to the whole document in the editor. It does not change the source `.docx` file.

## Known limitations

- **PDF layout.** The PDF comes from DocIO's layout engine, not the on-screen layout. Pagination can differ slightly on complex documents. Check the PDF of any layout-critical document.
- **Fonts.** The converter uses fonts installed on the machine. A missing font is replaced, which can change line breaks.
- **Word features.** Some content, such as SmartArt, some charts and complex fields, may not be editable or may not round-trip exactly.
