using System;
using System.IO;
using System.Reflection;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

class DesktopPlayer : Form {
    static readonly Assembly app = Assembly.GetExecutingAssembly();
    static readonly string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Percy");
    static readonly string build = Path.Combine(root,app.ManifestModule.ModuleVersionId.ToString());
    static readonly string site = Path.Combine(build,"site");
    [System.Runtime.InteropServices.DllImport("kernel32.dll",CharSet=System.Runtime.InteropServices.CharSet.Unicode)]
    static extern IntPtr LoadLibrary(string path);
    [STAThread] static int Main(string[] args) {
        try {
            Directory.CreateDirectory(site);
            foreach(string name in app.GetManifestResourceNames()){
                string path=Path.Combine(name.EndsWith(".dll") ? build : site,name);
                using(var input=app.GetManifestResourceStream(name)){
                    if(File.Exists(path) && new FileInfo(path).Length==input.Length) continue;
                    using(var output=File.Create(path)) input.CopyTo(output);
                }
            }
            AppDomain.CurrentDomain.AssemblyResolve += (sender,e)=>{
                string name=new AssemblyName(e.Name).Name;
                if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.WinForms") return null;
                return Assembly.LoadFrom(Path.Combine(build,name+".dll"));
            };
            Application.EnableVisualStyles();
            Application.Run(new DesktopPlayer());
            return 0;
        } catch(Exception e){ MessageBox.Show(e.Message,"Percy"); return 1; }
    }
    public DesktopPlayer(){
        Text="Percy";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(1180,760);
        BackColor=Color.FromArgb(9,9,22);
        Shown+=Launch;
    }
    async void Launch(object sender,EventArgs args){
        try {
            if(LoadLibrary(Path.Combine(build,"WebView2Loader.dll"))==IntPtr.Zero) throw new Exception("Cannot load WebView2.");
            var view=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
            Controls.Add(view);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"Profile"));
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("percy.example",site,CoreWebView2HostResourceAccessKind.DenyCors);
            core.ContainsFullScreenElementChanged+=(s,e)=>{
                bool full=core.ContainsFullScreenElement;
                FormBorderStyle=full?FormBorderStyle.None:FormBorderStyle.Sizable;
                WindowState=full?FormWindowState.Maximized:FormWindowState.Normal;
            };
            core.Navigate("https://percy.example/index.html");
        } catch(Exception e){MessageBox.Show(e.Message,"Percy");Close();}
    }
}

