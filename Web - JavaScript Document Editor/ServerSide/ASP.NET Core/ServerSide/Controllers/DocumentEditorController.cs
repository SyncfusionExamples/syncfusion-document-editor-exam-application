using Microsoft.AspNetCore.Mvc;
using Syncfusion.DocIO;
using DlsDocument = Syncfusion.DocIO.DLS.WordDocument;
using Syncfusion.DocIORenderer;
using EJ2Document = Syncfusion.EJ2.DocumentEditor.WordDocument;
using Syncfusion.Pdf;
using EJ2FormatType = Syncfusion.EJ2.DocumentEditor.FormatType;

namespace ServerSide.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DocumentEditorController : ControllerBase
{
    private const long MaxUploadBytes = 30 * 1024 * 1024;

    public class ExportParameter
    {
        public string? SfdtContent { get; set; }
        public string? FileName { get; set; }
    }

    // POST api/DocumentEditor/Import  (multipart/form-data, field "files")
    // Converts DOCX/DOC/RTF/TXT/WordML into SFDT JSON for the client editor.
    [HttpPost("Import")]
    [RequestSizeLimit(MaxUploadBytes)]
    public IActionResult Import(IFormFile files)
    {
        if (files == null || files.Length == 0)
            return BadRequest("No file was uploaded.");

        var format = GetFormatType(Path.GetExtension(files.FileName));
        if (format == null)
            return BadRequest("Unsupported file type.");

        try
        {
            using var stream = new MemoryStream();
            files.CopyTo(stream);
            stream.Position = 0;

            var document = EJ2Document.Load(stream, format.Value);
            var sfdt = Newtonsoft.Json.JsonConvert.SerializeObject(document);
            return Content(sfdt, "application/json");
        }
        catch (Exception)
        {
            return BadRequest("The document could not be imported.");
        }
    }

    // POST api/DocumentEditor/ExportPdf  (JSON body: { sfdtContent, fileName })
    // Converts SFDT JSON to a PDF file.
    [HttpPost("ExportPdf")]
    public IActionResult ExportPdf([FromBody] ExportParameter data)
    {
        if (string.IsNullOrWhiteSpace(data?.SfdtContent))
            return BadRequest("SFDT content is required.");

        try
        {
            using DlsDocument wordDocument = EJ2Document.Save(data.SfdtContent);
            using var renderer = new DocIORenderer();
            using PdfDocument pdf = renderer.ConvertToPDF(wordDocument);

            var output = new MemoryStream();
            pdf.Save(output);
            output.Position = 0;

            return File(output, "application/pdf", SafeFileName(data.FileName) + ".pdf");
        }
        catch (Exception)
        {
            return BadRequest("The document could not be exported.");
        }
    }

    private static string SafeFileName(string? name)
    {
        var baseName = Path.GetFileNameWithoutExtension(name ?? string.Empty);
        foreach (var c in Path.GetInvalidFileNameChars())
            baseName = baseName.Replace(c, '_');
        return string.IsNullOrWhiteSpace(baseName) ? "Document" : baseName;
    }

    private static EJ2FormatType? GetFormatType(string extension) =>
        extension.ToLowerInvariant() switch
        {
            ".dotx" or ".docx" or ".docm" or ".dotm" => EJ2FormatType.Docx,
            ".dot" or ".doc" => EJ2FormatType.Doc,
            ".rtf" => EJ2FormatType.Rtf,
            ".txt" => EJ2FormatType.Txt,
            ".xml" => EJ2FormatType.WordML,
            _ => null
        };
}
