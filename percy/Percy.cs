using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Reflection;
using System.Diagnostics;
using System.Threading;
using System.Windows.Forms;
using System.Drawing;

[assembly: AssemblyTitle("Percy")]
[assembly: AssemblyProduct("Percy")]
class Percy {
    const string Url = "http://127.0.0.1:8176/";
    static readonly Assembly App = Assembly.GetExecutingAssembly();

    static void Serve(object client) {
        using(var socket = (TcpClient)client) try {
            socket.ReceiveTimeout = socket.SendTimeout = 5000;
            var stream = socket.GetStream();
            var buffer = new byte[16384];
            string request = "";
            int count = 0;
            while(count < buffer.Length) {
                int n = stream.Read(buffer,count,buffer.Length-count);
                if(n == 0) return;
                count += n;
                request = Encoding.ASCII.GetString(buffer,0,count);
                if(request.Contains("\r\n\r\n")) break;
            }
            var parts = request.Split('\r')[0].Split(' ');
            if(parts.Length != 3 || parts[0] != "GET" ||
                request.IndexOf("\r\nHost: "+socket.Client.LocalEndPoint+"\r\n",StringComparison.OrdinalIgnoreCase)<0) return;
            string name = parts[1].Split('?')[0].TrimStart('/');
            if(name == "") name = "index.html";
            using(var file = App.GetManifestResourceStream(name)) {
                string type = name.EndsWith(".js") ? "text/javascript" : name.EndsWith(".jpg") ? "image/jpeg" :
                              name.EndsWith(".ico") ? "image/x-icon" : "text/html; charset=utf-8";
                string response = file == null ? "404 Not Found\r\nContent-Length: 0" :
                    "200 OK\r\nContent-Type: "+type+"\r\nContent-Length: "+file.Length;
                var header = Encoding.ASCII.GetBytes("HTTP/1.1 "+response+"\r\nConnection: close\r\nCache-Control: no-cache\r\n\r\n");
                stream.Write(header,0,header.Length);
                if(file != null) file.CopyTo(stream);
            }
        } catch(IOException) {} catch(SocketException) {}
    }

    static void Open() {
        string edge = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),@"Microsoft\Edge\Application\msedge.exe");
        if(File.Exists(edge)) Process.Start(edge,"--app="+Url);
        else Process.Start(Url);
    }

    [STAThread]
    static void Main(string[] args) {
        try {
            bool test = Array.IndexOf(args,"--test")>=0;
            var server = new TcpListener(IPAddress.Loopback,test ? 18176 : 8176);
            try { server.Start(); }
            catch(SocketException) {
                if(test) throw;
                using(var web = new WebClient()) {
                    web.Proxy=null;
                    if(!web.DownloadString(Url).Contains("<title>Percy")) throw new Exception("Port 8176 is already in use.");
                }
                Open(); return;
            }
            if(test) {
                for(int i=0;i<App.GetManifestResourceNames().Length;i++) Serve(server.AcceptTcpClient());
                return;
            }
            var worker = new Thread(delegate() {
                while(true) ThreadPool.QueueUserWorkItem(Serve,server.AcceptTcpClient());
            });
            worker.IsBackground=true;
            worker.Start();
            using(var tray = new NotifyIcon()) {
                tray.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                tray.Text="Percy";
                tray.ContextMenu=new ContextMenu();
                tray.ContextMenu.MenuItems.Add("Open Percy",delegate { Open(); });
                tray.ContextMenu.MenuItems.Add("Exit Percy",delegate { Application.Exit(); });
                tray.DoubleClick+=delegate { Open(); };
                tray.Visible=true;
                Open();
                Application.Run();
                tray.Visible=false;
            }
        } catch(Exception e) {
            if(Array.IndexOf(args,"--test")<0) MessageBox.Show(e.Message,"Percy");
            Environment.ExitCode=1;
        }
    }
}

