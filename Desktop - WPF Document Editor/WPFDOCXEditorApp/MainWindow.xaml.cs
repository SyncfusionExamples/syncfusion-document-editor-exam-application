using System.ComponentModel;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media;
using Microsoft.Win32;
using Syncfusion.Windows.Controls.RichTextBoxAdv;
using Syncfusion.Windows.Tools.Controls;

namespace WPFDOCXEditorApp
{
    public partial class MainWindow : Window
    {
        private const string OpenFilter =
            "Word documents (*.docx;*.doc;*.dotx;*.rtf)|*.docx;*.doc;*.dotx;*.rtf|HTML (*.html;*.htm)|*.html;*.htm|Text (*.txt)|*.txt|All files (*.*)|*.*";
        private const string SaveFilter =
            "Word document (*.docx)|*.docx|Word 97-2003 (*.doc)|*.doc|Rich Text (*.rtf)|*.rtf|HTML (*.html)|*.html|Text (*.txt)|*.txt";
        private const double CompactWidth = 820;

        private string? _currentPath;
        private bool _dirty;

        // Exposed for XAML bindings (toolbar buttons).
        public ICommand NewCmd { get; }
        public ICommand OpenCmd { get; }
        public ICommand SaveCmd { get; }
        public ICommand SaveAsCmd { get; }
        public ICommand ExportDocxCmd { get; }
        public ICommand ExportPdfCmd { get; }
        public ICommand ExitCmd { get; }

        public MainWindow()
        {
            NewCmd = new RelayCommand(NewDocument);
            OpenCmd = new RelayCommand(OpenDocument);
            SaveCmd = new RelayCommand(() => SaveCurrent());
            SaveAsCmd = new RelayCommand(() => SaveAs());
            ExportDocxCmd = new RelayCommand(ExportDocx);
            ExportPdfCmd = new RelayCommand(ExportPdf);
            ExitCmd = new RelayCommand(Close);

            InitializeComponent();

            InputBindings.Add(new KeyBinding(NewCmd, Key.N, ModifierKeys.Control));
            InputBindings.Add(new KeyBinding(OpenCmd, Key.O, ModifierKeys.Control));
            InputBindings.Add(new KeyBinding(SaveCmd, Key.S, ModifierKeys.Control));
            InputBindings.Add(new KeyBinding(SaveAsCmd, Key.S, ModifierKeys.Control | ModifierKeys.Shift));
            InputBindings.Add(new KeyBinding(ExportPdfCmd, Key.E, ModifierKeys.Control | ModifierKeys.Shift));

            richTextBoxAdv.ContentChanged += (_, _) => { _dirty = true; UpdateTitle(); };
            Loaded += (_, _) =>
            {
                ApplyA4Layout();
                RewireRibbonFileCommands();
                UpdateCompactMode();
            };
            SizeChanged += (_, _) => UpdateCompactMode();
            Closing += OnClosing;
        }

        // The ribbon's built-in File commands bypass this window's state (current path, unsaved-changes
        // prompt), so the backstage and quick-access buttons are redirected to the same commands as the toolbar.
        private void RewireRibbonFileCommands()
        {
            var ribbon = FindVisual<Ribbon>(richTextRibbon);
            if (ribbon is null) return;

            foreach (var button in FindAllVisual<ButtonBase>(ribbon))
            {
                if (button.Command == ApplicationCommands.Save) button.Command = SaveCmd;
                else if (button.Command == ApplicationCommands.SaveAs) button.Command = SaveAsCmd;
                else if (button.Command == ApplicationCommands.Open) button.Command = OpenCmd;
                else if (button.Command == ApplicationCommands.New) button.Command = NewCmd;
            }

            var backstage = ribbon.BackStage;
            if (backstage is null) return;

            BackStageCommandButton Existing(string name) =>
                backstage.Items.OfType<BackStageCommandButton>().First(b => b.Name == name);
            BackStageCommandButton Make(string header, ICommand command) =>
                new() { Header = header, Command = command };

            var open = Existing("PART_BackstageOpenButton");
            var save = Existing("PART_BackstageSaveButton");
            var saveAs = Existing("PART_BackstageSaveAsButton");
            var print = Existing("PART_BackstagePrintButton");
            var info = backstage.Items.OfType<BackstageTabItem>().First();
            var help = backstage.Items.OfType<BackstageTabItem>().Last();

            open.Header = "Open (Import DOCX)";
            open.Command = OpenCmd;
            save.Command = SaveCmd;
            saveAs.Command = SaveAsCmd;

            // Detach the existing items before re-adding them in the new order.
            backstage.Items.Clear();
            backstage.Items.Add(info);
            backstage.Items.Add(Make("New", NewCmd));
            backstage.Items.Add(open);
            backstage.Items.Add(save);
            backstage.Items.Add(saveAs);
            backstage.Items.Add(Make("Export DOCX", ExportDocxCmd));
            backstage.Items.Add(Make("Export PDF", ExportPdfCmd));
            backstage.Items.Add(print);
            backstage.Items.Add(help);
            backstage.Items.Add(Make("Exit", ExitCmd));
        }

        private void CloseBackstage()
        {
            var ribbon = FindVisual<Ribbon>(richTextRibbon);
            if (ribbon is not null) ribbon.IsBackStageVisible = false;
        }

        // Hide button captions on narrow windows; icons and tooltips remain.
        private void UpdateCompactMode()
        {
            var visibility = ActualWidth < CompactWidth ? Visibility.Collapsed : Visibility.Visible;
            foreach (var label in FindAllVisual<TextBlock>(actionBar).Where(t => Equals(t.Tag, "label")))
                label.Visibility = visibility;
        }

        private static T? FindVisual<T>(DependencyObject root) where T : DependencyObject =>
            FindAllVisual<T>(root).FirstOrDefault();

        private static IEnumerable<T> FindAllVisual<T>(DependencyObject root) where T : DependencyObject
        {
            int count = VisualTreeHelper.GetChildrenCount(root);
            for (int i = 0; i < count; i++)
            {
                var child = VisualTreeHelper.GetChild(root, i);
                if (child is T match) yield return match;
                foreach (var nested in FindAllVisual<T>(child)) yield return nested;
            }
        }

        // A4 (210 x 297 mm) at 96 DPI with 1-inch margins; header/footer 0.5 inch from the page edge.
        private void ApplyA4Layout()
        {
            foreach (SectionAdv section in richTextBoxAdv.Document.Sections)
            {
                section.SectionFormat.PageSize = new Size(793.7, 1122.5);
                section.SectionFormat.PageMargin = new Thickness(96);
                section.SectionFormat.HeaderDistance = 48;
                section.SectionFormat.FooterDistance = 48;
            }
            _dirty = false;
            UpdateTitle();
        }

        private void UpdateTitle()
        {
            string name = _currentPath is null ? "Untitled" : Path.GetFileName(_currentPath);
            Title = $"{name}{(_dirty ? "*" : "")} - DOCX Editor";
        }

        private bool ConfirmDiscard()
        {
            if (!_dirty) return true;
            var result = MessageBox.Show(this, "Save changes to the current document?", "DOCX Editor",
                MessageBoxButton.YesNoCancel, MessageBoxImage.Question);
            return result switch
            {
                MessageBoxResult.Yes => SaveCurrent(),
                MessageBoxResult.No => true,
                _ => false,
            };
        }

        private void OnClosing(object? sender, CancelEventArgs e)
        {
            if (!ConfirmDiscard()) e.Cancel = true;
        }

        private void NewDocument()
        {
            CloseBackstage();
            if (!ConfirmDiscard()) return;
            richTextBoxAdv.Document = new DocumentAdv();
            _currentPath = null;
            ApplyA4Layout();
            statusText.Text = "New document";
        }

        private void OpenDocument()
        {
            CloseBackstage();
            if (!ConfirmDiscard()) return;
            var dialog = new OpenFileDialog { Filter = OpenFilter, Title = "Import document" };
            if (dialog.ShowDialog(this) != true) return;
            try
            {
                richTextBoxAdv.Load(dialog.FileName);
                _currentPath = dialog.FileName;
                _dirty = false;
                UpdateTitle();
                statusText.Text = $"Opened {dialog.FileName}";
            }
            catch (Exception ex) when (IsFileError(ex))
            {
                ShowError("Could not open the file. It may be corrupt, password-protected or in use.", ex);
            }
        }

        private bool SaveCurrent()
        {
            CloseBackstage();
            return _currentPath is null ? SaveAs() : SaveTo(_currentPath);
        }

        private bool SaveAs()
        {
            CloseBackstage();
            string? path = PickSavePath(SaveFilter, ".docx", "Save As");
            return path is not null && SaveTo(path);
        }

        private bool SaveTo(string path)
        {
            try
            {
                richTextBoxAdv.Save(path);
                _currentPath = path;
                _dirty = false;
                UpdateTitle();
                statusText.Text = $"Saved {path}";
                return true;
            }
            catch (Exception ex) when (IsFileError(ex))
            {
                ShowError("Could not save the file.", ex);
                return false;
            }
        }

        // Export writes a copy and leaves the current document path and unsaved state untouched.
        private void ExportDocx()
        {
            CloseBackstage();
            string? path = PickSavePath("Word document (*.docx)|*.docx", ".docx", "Export DOCX");
            if (path is null) return;
            try
            {
                using var stream = new FileStream(path, FileMode.Create, FileAccess.Write, FileShare.None);
                richTextBoxAdv.Save(stream, Syncfusion.Windows.Controls.RichTextBoxAdv.FormatType.Docx);
                statusText.Text = $"Exported DOCX {path}";
            }
            catch (Exception ex) when (IsFileError(ex))
            {
                ShowError("Could not export the DOCX file.", ex);
            }
        }

        private void ExportPdf()
        {
            CloseBackstage();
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
    }
}


