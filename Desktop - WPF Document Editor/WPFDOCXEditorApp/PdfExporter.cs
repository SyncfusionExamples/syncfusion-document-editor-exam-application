using System.IO;
using Syncfusion.DocIO;
using Syncfusion.DocIO.DLS;
using Syncfusion.DocToPDFConverter;
using Syncfusion.Pdf;
using Syncfusion.Windows.Controls.RichTextBoxAdv;

namespace WPFDOCXEditorApp
{
    /// <summary>
    /// Exports the editor content to PDF fully offline: editor -> DOCX (in memory) -> DocIO -> DocToPDFConverter.
    /// </summary>
    internal static class PdfExporter
    {
        public static void Export(SfRichTextBoxAdv editor, string pdfPath)
        {
            using var docx = new MemoryStream();
            editor.Save(docx, Syncfusion.Windows.Controls.RichTextBoxAdv.FormatType.Docx);
            docx.Position = 0;

            using var word = new WordDocument(docx, Syncfusion.DocIO.FormatType.Docx);
            using var converter = new DocToPDFConverter();
            converter.Settings.PreserveFormFields = true;
            using PdfDocument pdf = converter.ConvertToPDF(word);
            using var output = new FileStream(pdfPath, FileMode.Create, FileAccess.Write, FileShare.None);
            pdf.Save(output);
        }
    }
}
