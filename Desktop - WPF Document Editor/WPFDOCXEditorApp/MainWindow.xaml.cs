using System.IO;
using System.Windows;
using System.Windows.Input;
using Microsoft.Win32;
using Syncfusion.Windows.Controls.RichTextBoxAdv;
using Syncfusion.Windows.Tools.Controls;

namespace WPFDOCXEditorApp
{
    public partial class MainWindow : RibbonWindow
    {
        #region Fields
        private string? _currentPath;
        private bool _dirty;
        private Dictionary<string, (double WidthPt, double HeightPt)>? _pageSizesCollection;
        public ICommand ExportPdfCmd { get; }
        #endregion

        #region Constructor
        public MainWindow()
        {
            ExportPdfCmd = new RelayCommand(ExportPdf);

            InitializeComponent();
            InitializePageSizes();
            InputBindings.Add(new KeyBinding(ExportPdfCmd, Key.E, ModifierKeys.Control | ModifierKeys.Shift));
            richTextBoxAdv.ContentChanged += (_, _) => { _dirty = true; UpdateTitle(); };
            richTextBoxAdv.Load(@"Assets/Exam_Question_Paper.docx");
        }
        #endregion

        #region PDF Export Implementation
        private void UpdateTitle()
        {
            string name = _currentPath is null ? "Untitled" : Path.GetFileName(_currentPath);
            Title = $"{name}{(_dirty ? "*" : "")} - DOCX Editor";
        }

        private void ExportPdf()
        {
            string? path = PickSavePath("PDF document (*.pdf)|*.pdf", ".pdf", "Export PDF");
            if (path is null) return;
            try
            {
                Mouse.OverrideCursor = Cursors.Wait;
                PdfExporter.Export(richTextBoxAdv, path);
                statusText.Text = $"Exported PDF {path}";
            }
            catch (Exception ex) when (IsFileError(ex))
            {
                ShowError("Could not export the PDF.", ex);
            }
            finally
            {
                Mouse.OverrideCursor = null;
            }
        }

        private string? PickSavePath(string filter, string extension, string title)
        {
            var dialog = new SaveFileDialog
            {
                Filter = filter,
                DefaultExt = extension,
                AddExtension = true,
                Title = title,
                FileName = _currentPath is null ? "Document" : Path.GetFileNameWithoutExtension(_currentPath),
            };
            return dialog.ShowDialog(this) == true ? dialog.FileName : null;
        }

        private static bool IsFileError(Exception ex) =>
            ex is IOException or UnauthorizedAccessException or InvalidOperationException or NotSupportedException or ArgumentException;

        private void ShowError(string message, Exception ex) =>
            MessageBox.Show(this, $"{message}\n\n{ex.Message}", "DOCX Editor", MessageBoxButton.OK, MessageBoxImage.Error);

        #endregion

        #region PageSizes Implementation
        private void InitializePageSizes()
        {
            var items = new List<PageSizeItem>
            {
                new PageSizeItem { Key = "Letter",    Width = "612 pt",   Height = "792 pt",    Icon = "\uE8A5" },
                new PageSizeItem { Key = "Tabloid",   Width = "792 pt",   Height = "1224 pt",   Icon = "\uE7C3" },
                new PageSizeItem { Key = "Legal",     Width = "612 pt",   Height = "1008 pt",   Icon = "\uE8A5" },
                new PageSizeItem { Key = "Statement", Width = "396 pt",   Height = "612 pt",    Icon = "\uE8A5" },
                new PageSizeItem { Key = "Executive", Width = "522 pt",   Height = "756 pt",    Icon = "\uE8A5" },
                new PageSizeItem { Key = "A3",        Width = "841.9 pt", Height = "1190.6 pt", Icon = "\uE7C3" },
                new PageSizeItem { Key = "A4",        Width = "595.3 pt", Height = "841.9 pt",  Icon = "\uE8A5" },
                new PageSizeItem { Key = "B4 (JIS)",  Width = "728.5 pt", Height = "1031.8 pt", Icon = "\uE7C3" },
                new PageSizeItem { Key = "B5 (JIS)",  Width = "515.9 pt", Height = "728.5 pt",  Icon = "\uE8A5" }
            };
            pageSize.ItemsSource = items;

            _pageSizesCollection = new Dictionary<string, (double WidthPt, double HeightPt)>
            {
                { "Letter",    (612, 792) },
                { "Tabloid",   (792, 1224) },
                { "Legal",     (612, 1008) },
                { "Statement", (396, 612) },
                { "Executive", (522, 756) },
                { "A3",        (841.9, 1190.6) },
                { "A4",        (595.3, 841.9) },
                { "B4 (JIS)",  (728.5, 1031.8) },
                { "B5 (JIS)",  (515.9, 728.5) }
            };
        }

        private void pageSize_SelectionChanged(object sender, System.Windows.Controls.SelectionChangedEventArgs e)
        {
            if (pageSize.SelectedItem is not PageSizeItem selected || _pageSizesCollection == null)
                return;

            if (richTextBoxAdv?.Document == null)
                return;

            if (_pageSizesCollection.TryGetValue(selected.Key, out var size))
            {
                foreach (SectionAdv section in richTextBoxAdv.Document.Sections)
                {
                    section.SectionFormat.PageSize = new Size(
                        (size.WidthPt * 96.0) / 72.0,
                        (size.HeightPt * 96.0) / 72.0);
                }
            }
        }
        #endregion
    }

    public class PageSizeItem
    {
        public string Key { get; set; } = string.Empty;
        public string Width { get; set; } = string.Empty;
        public string Height { get; set; } = string.Empty;
        public string Icon { get; set; } = "\uE8A5";
        public string Dimensions => $"{Width} \u00D7 {Height}";
        public override string ToString() => $"{Key}: {Width} \u00D7 {Height}";
    }
}