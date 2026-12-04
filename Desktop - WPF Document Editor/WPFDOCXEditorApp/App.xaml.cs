using System.Windows;
using Syncfusion.Licensing;

namespace WPFDOCXEditorApp
{
    public partial class App : Application
    {
        public App()
        {
            // The key is validated locally (no network call). Never hard-code it in source.
            string? key = Environment.GetEnvironmentVariable("SYNCFUSION_LICENSE_KEY");
            if (!string.IsNullOrWhiteSpace(key))
            {
                SyncfusionLicenseProvider.RegisterLicense(key);
            }
        }
    }
}
