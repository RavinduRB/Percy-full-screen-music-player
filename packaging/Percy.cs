using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Threading;
using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;

class Percy {
    static TcpListener server;
    static string host;
    static void Serve(object state) {
        using (var client = (TcpClient)state) {
            try {
                client.ReceiveTimeout = client.SendTimeout = 5000;
                var stream = client.GetStream();
                var reader = new StreamReader(stream);
                string request = reader.ReadLine() ?? "";
                bool valid = false;
                for (int i=0; i<100; i++) {
                    string line = reader.ReadLine();
                    if (String.IsNullOrEmpty(line)) break;
                    if (line.Equals("Host: " + host, StringComparison.OrdinalIgnoreCase)) valid = true;
                }
                if (!valid || !request.StartsWith("GET /")) return;
                string name = request.Substring(5).Split(' ', '?')[0];
                if (name == "") name = "index.html";
                using (var file = Assembly.GetExecutingAssembly().GetManifestResourceStream(name)) {
                    var writer = new StreamWriter(stream, System.Text.Encoding.ASCII);
                    if (file == null) writer.Write("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n");
                    else {
                        string type = name.EndsWith(".js") ? "application/javascript" : name.EndsWith(".jpg") ? "image/jpeg" : name.EndsWith(".png") ? "image/png" : "text/html; charset=utf-8";
                        writer.Write("HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-cache\r\nContent-Type: "+type+"\r\nContent-Length: "+file.Length+"\r\n\r\n");
                    }
                    writer.Flush();
                    if (file != null) file.CopyTo(stream);
                }
            } catch (IOException) {} catch (SocketException) {}
        }
    }
    static void Listen() {
        try { while(true) ThreadPool.QueueUserWorkItem(Serve,server.AcceptTcpClient()); }
        catch (SocketException) {} catch (ObjectDisposedException) {}
    }
    static void Open() { Process.Start("http://" + host + "/"); }
    [STAThread] static int Main(string[] args) {
        bool test = args.Length > 0 && args[0]=="--test";
        server = new TcpListener(IPAddress.Loopback,test ? 0 : 8176);
        try { server.Start(); }
        catch (SocketException) {
            host="127.0.0.1:8176";
            try {
                using(var web=new WebClient()) {
                    if(web.DownloadString("http://"+host+"/").Contains("<title>Percy")) { Open(); return 0; }
                }
            } catch(WebException) {}
            MessageBox.Show("Port 8176 is unavailable. Close the other application and reopen Percy."); return 1;
        }
        host = server.LocalEndpoint.ToString();
        new Thread(Listen){IsBackground=true}.Start();
        if(test) {
            using(var web=new WebClient()) {
                foreach(string name in Assembly.GetExecutingAssembly().GetManifestResourceNames())
                    if(web.DownloadData("http://"+host+"/"+name).Length==0) return 1;
                return web.DownloadString("http://"+host+"/").Contains("<title>Percy") ? 0 : 1;
            }
        }
        using(var tray=new NotifyIcon()) {
            tray.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            tray.Text="Percy";
            tray.ContextMenu=new ContextMenu();
            tray.ContextMenu.MenuItems.Add("Open Percy",delegate {Open();});
            tray.ContextMenu.MenuItems.Add("Exit",delegate {Application.Exit();});
            tray.DoubleClick+=delegate {Open();};
            tray.Visible=true;
            Open();
            Application.Run();
            tray.Visible=false;
        }
        server.Stop();
        return 0;
    }
}
